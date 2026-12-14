import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronRight, Download, Mail, QrCode as QrIcon, ScanLine, Users } from 'lucide-react';
import qrcode from 'qrcode-generator';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { QrCode } from '@/components/ui/QrCode';
import { Radio, Row, RowGroup, Segmented, TextField } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { AppLogo } from '@/components/brand/AppLogo';
import { ScrollIndicator } from '@/components/ui/ScrollIndicator';
import { color, radius, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useApp } from '@/store/appStore';
import { plural } from '@/lib/format';
import type { Device } from '@/features/devices/types';
import { BuzzRecorder } from './Buzz';
import { isEmail } from './AmigoSheet';

/**
 * Add an Amigo, one decision per step:
 *   1. how — scan their code (camera) · show my QR code · invite by email
 *   2. which group — existing · new (name + optional buzz) · none (optional buzz of their own)
 *   3. the QR code (save image, share to WhatsApp / Telegram) or the email field
 * Scanning skips 2–3: it opens the camera screen (`onScan`).
 */
type Step = 'how' | 'group' | 'qr' | 'email';
type Method = 'qr' | 'email';
type GroupMode = 'existing' | 'new' | 'none';

/** Height of the group step's content area: fits name + full buzz recorder (with its controls). */
const GROUP_PANEL_H = 336;

export function InviteSheet({ device, open, onClose, onScan }: { device: Device; open: boolean; onClose: () => void; onScan: () => void }) {
  const user = useApp((s) => s.user);
  const groups = useApp((s) => s.groups);
  const amigos = useApp((s) => s.amigos);
  const createGroup = useApp((s) => s.createGroup);
  const sendInvite = useApp((s) => s.sendInvite);
  const addAmigo = useApp((s) => s.addAmigoToDevice);
  const setAmigoGroup = useApp((s) => s.setAmigoGroup);
  const setAmigoBuzz = useApp((s) => s.setAmigoBuzz);
  const createDemoAmigo = useApp((s) => s.createDemoAmigo);

  const [step, setStep] = useState<Step>('how');
  const [method, setMethod] = useState<Method>('qr');
  const [mode, setMode] = useState<GroupMode>(groups.length ? 'existing' : 'none');
  const [groupId, setGroupId] = useState(groups[0]?.id ?? '');
  const [newName, setNewName] = useState('');
  const [buzz, setBuzz] = useState<number[] | undefined>();
  const [nameError, setNameError] = useState<string>();
  /** The group decided at step 2 (created then, if new). */
  const [chosen, setChosen] = useState<string | undefined>();
  const panel = useRef<HTMLDivElement>(null);

  // fresh start every time the sheet opens
  useEffect(() => {
    if (!open) return;
    setStep('how');
    setMode(groups.length ? 'existing' : 'none');
    setGroupId(groups[0]?.id ?? '');
    setNewName('');
    setBuzz(undefined);
    setNameError(undefined);
    setChosen(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pick = (m: Method) => (setMethod(m), setStep('group'));
  const confirmGroup = () => {
    if (mode === 'new') {
      if (!newName.trim()) return setNameError('Name your new group');
      setChosen(createGroup(newName, buzz));
    } else setChosen(mode === 'existing' ? groupId || undefined : undefined);
    setStep(method);
  };
  const groupName = groups.find((g) => g.id === chosen)?.name;
  const soloBuzz = mode === 'none' ? buzz : undefined;

  const titles: Record<Step, [string, string]> = {
    how: ['Add an Amigo', 'How would you like to connect?'],
    group: ['Which group?', method === 'qr' ? 'For the friend who scans your code' : 'For the friend you’re inviting'],
    qr: ['Your code', groupName ? `They’ll join ${groupName}` : 'They’ll be added as an individual Amigo'],
    email: ['Invite by email', groupName ? `They’ll join ${groupName} when they accept` : 'They’ll be added as an individual Amigo'],
  };
  const back = step === 'group' ? () => setStep('how') : step === 'qr' || step === 'email' ? () => setStep('group') : undefined;

  // Mockup: a friend "scans" the code (tap the code) and connects.
  const simulateScan = () => {
    const next = amigos.find((a) => !(device.amigoIds ?? []).includes(a.id)) ?? createDemoAmigo();
    setAmigoGroup(next.id, chosen);
    if (!chosen) setAmigoBuzz(next.id, soloBuzz);
    addAmigo(device.id, next.id);
    toast(`${next.name} scanned your code — you’re now Amigos`);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} onBack={back} title={titles[step][0]} subtitle={titles[step][1]}>
      {step === 'how' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
          <Choice icon={<ScanLine size={22} />} title="Scan their code" detail="Use your camera on a friend’s Rovelo code" onClick={() => (onClose(), onScan())} />
          <Choice icon={<QrIcon size={22} />} title="Show my QR code" detail="Let a friend scan yours, or share it" onClick={() => pick('qr')} />
          <Choice icon={<Mail size={22} />} title="Invite by email" detail="Send a request to their inbox" onClick={() => pick('email')} />
        </div>
      ) : null}

      {step === 'group' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.md }}>
          <Segmented<GroupMode>
            label="Add them to"
            value={mode}
            onChange={(m) => (setMode(m), setNameError(undefined))}
            options={[
              { value: 'existing', label: 'Existing', disabled: !groups.length },
              { value: 'new', label: 'New group' },
              { value: 'none', label: 'No group' },
            ]}
          />

          {/* one fixed-height area: switching tabs never resizes the sheet or moves Continue.
              It scrolls with the app's own fading indicator (no native scrollbar) and fades at the bottom. */}
          <div style={{ position: 'relative', height: GROUP_PANEL_H }}>
          <ScrollIndicator target={panel} top={4} bottom={4} right={-10} />
          <div
            ref={panel}
            className="rv-scroll"
            style={{
              height: '100%',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: space.md,
              maskImage: 'linear-gradient(to bottom, #000 calc(100% - 28px), transparent)',
              WebkitMaskImage: 'linear-gradient(to bottom, #000 calc(100% - 28px), transparent)',
              paddingBottom: 24,
            }}
          >
            {mode === 'existing' ? (
              <RowGroup>
                {groups.map((g) => {
                  const n = amigos.filter((a) => a.groupId === g.id).length;
                  return (
                    <Row
                      key={g.id}
                      icon={<Users size={18} />}
                      label={g.name}
                      detail={`${plural(n, 'Amigo')} · has its own buzz`}
                      control={<Radio selected={groupId === g.id} />}
                      onClick={() => setGroupId(g.id)}
                    />
                  );
                })}
              </RowGroup>
            ) : null}

            {mode === 'new' ? (
              <>
                <Field step="1" title="Name your group">
                  <TextField
                    label="Group name"
                    hideLabel
                    value={newName}
                    onChange={(v) => (setNewName(v), setNameError(undefined))}
                    placeholder="e.g. Weekend hikers"
                    error={nameError}
                  />
                </Field>
                <Field step="2" title="Give it a buzz" optional>
                  <BuzzRecorder value={buzz} onChange={setBuzz} />
                </Field>
              </>
            ) : null}

            {mode === 'none' ? (
              <>
                <Text variant="caption" color={color.textSecondary} style={{ paddingLeft: space.xxs }}>
                  They’ll be an individual Amigo. A buzz of their own lets you tell it’s them.
                </Text>
                <Field title="Their buzz" optional>
                  <BuzzRecorder value={buzz} onChange={setBuzz} />
                </Field>
              </>
            ) : null}
          </div>
          </div>

          <Button onClick={confirmGroup}>Continue</Button>
        </div>
      ) : null}

      {step === 'qr' ? <QrStep device={device} inviter={user?.name ?? 'A friend'} group={groupName} onSimulate={simulateScan} /> : null}

      {step === 'email' ? (
        <EmailStep
          device={device}
          onSend={(email) => {
            sendInvite(device.id, email, chosen, soloBuzz);
            toast(`Request sent to ${email}`);
            onClose();
          }}
        />
      ) : null}
    </Sheet>
  );
}

/** A labelled part of the group step, optionally numbered — keeps "name it" from getting lost. */
function Field({ step, title, optional, children }: { step?: string; title: string; optional?: boolean; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: space.xs }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: space.xs, paddingLeft: space.xxs }}>
        {step ? (
          <span style={{ width: 22, height: 22, borderRadius: 11, display: 'grid', placeItems: 'center', background: color.accent, color: color.onAccent, fontSize: 12, fontWeight: 700 }}>{step}</span>
        ) : null}
        <Text variant="label">{title}</Text>
        {optional ? (
          <Text variant="caption" as="span" color={color.textMuted}>
            · optional
          </Text>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function Choice({ icon, title, detail, onClick }: { icon: ReactNode; title: string; detail: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        minHeight: 76,
        padding: `${space.sm}px ${space.md}px`,
        borderRadius: radius.md,
        display: 'flex',
        alignItems: 'center',
        gap: space.md,
        textAlign: 'left',
        background: 'linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.04))',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), inset 0 0 0 1px rgba(255,255,255,0.08)',
      }}
    >
      <span style={{ width: 48, height: 48, borderRadius: 24, flexShrink: 0, display: 'grid', placeItems: 'center', background: color.accent, color: color.onAccent }}>{icon}</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <Text variant="label">{title}</Text>
        <Text variant="caption" color={color.textMuted} style={{ marginTop: 2 }}>
          {detail}
        </Text>
      </span>
      <ChevronRight size={20} color={color.textMuted} />
    </button>
  );
}

function QrStep({ device, inviter, group, onSimulate }: { device: Device; inviter: string; group?: string; onSimulate: () => void }) {
  const vp = useAppViewport();
  const link = useMemo(
    () => `rovelo://amigo/invite/${device.code}?from=${encodeURIComponent(inviter)}${group ? `&group=${encodeURIComponent(group)}` : ''}`,
    [device.code, inviter, group],
  );
  const size = Math.min(220, vp.contentWidth * 0.62);
  const message = `${inviter} invited you to be Amigos on Rovelo${group ? ` (${group})` : ''}. Open this on your phone: ${link}`;
  const busy = useRef(false);

  const saveImage = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const blob = await qrPng(link, `Scan to be Amigos with ${inviter}`);
      const filename = 'rovelo-amigo-code.png';
      // Inside Claude's artifact viewer, files go through its downloads capability (the viewer
      // confirms); in a normal browser build, a plain download link does the job.
      const host = (window as unknown as { claude?: { use?: (n: string) => Promise<HostDownloads | null> } }).claude;
      const downloads = host?.use ? await host.use('downloads') : null;
      if (downloads) {
        await downloads.save({ filename, data: blob });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }
      toast('Code saved as an image');
    } catch (e) {
      const code = (e as { code?: string } | undefined)?.code;
      if (code !== 'declined') toast('Couldn’t save the image here');
    } finally {
      busy.current = false;
    }
  };
  const share = (where: 'whatsapp' | 'telegram') => {
    const url =
      where === 'whatsapp'
        ? `https://wa.me/?text=${encodeURIComponent(message)}`
        : `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space.lg }}>
      <button
        type="button"
        onClick={onSimulate}
        aria-label="Your QR code. In this demo, tap it to simulate a friend scanning it"
        style={{ padding: space.sm, borderRadius: radius.md, background: '#FFFFFF', lineHeight: 0, boxShadow: '0 16px 40px rgba(0,0,0,0.35)' }}
      >
        <QrCode value={link} size={size} label="Your Rovelo QR code" />
      </button>
      <Text variant="caption" color={color.textMuted} align="center">
        Ask your friend to scan this with their phone camera. <br />
        <span style={{ opacity: 0.8 }}>Demo: tap the code to pretend they did.</span>
      </Text>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: space.sm }}>
        <Button variant="glass" icon={<Download size={18} />} onClick={saveImage}>
          Save image
        </Button>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: space.sm }}>
          <ShareButton label="WhatsApp" logo="whatsapp" onClick={() => share('whatsapp')} />
          <ShareButton label="Telegram" logo="telegram" onClick={() => share('telegram')} />
        </div>
      </div>
    </div>
  );
}

function ShareButton({ label, logo, onClick }: { label: string; logo: 'whatsapp' | 'telegram'; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Share on ${label}`}
      style={{ minHeight: 52, borderRadius: radius.pill, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: space.xs, fontWeight: 700, fontSize: 15, background: color.accent, color: color.onAccent }}
    >
      <AppLogo app={logo} size={18} color="#3A0E0D" />
      {label}
    </button>
  );
}

function EmailStep({ device, onSend }: { device: Device; onSend: (email: string) => void }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const send = () => {
    const v = email.trim();
    if (!isEmail(v)) return setError('Enter your friend’s email');
    if ((device.invites ?? []).some((i) => i.email.toLowerCase() === v.toLowerCase())) return setError('You’ve already sent them a request');
    onSend(v);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: space.md }}>
      <TextField
        label="Friend’s email"
        hideLabel
        type="email"
        autoComplete="email"
        value={email}
        onChange={(v) => (setEmail(v), setError(undefined))}
        placeholder="Friend’s email"
        error={error}
      />
      <Button onClick={send}>Send request</Button>
    </div>
  );
}

/** Claude artifact viewer's downloads capability (only what we use). */
interface HostDownloads {
  save(req: { filename: string; data: Blob }): Promise<{ status: string }>;
}

/** The QR as a shareable PNG: white card, code, one line underneath. */
async function qrPng(value: string, caption: string): Promise<Blob> {
  const qr = qrcode(0, 'M');
  qr.addData(value);
  qr.make();
  const n = qr.getModuleCount();
  const cell = 12;
  const pad = 48;
  const w = n * cell + pad * 2;
  const h = w + 56;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = '#FFFFFF';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#3A0E0D';
  for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) if (qr.isDark(r, col)) g.fillRect(pad + col * cell, pad + r * cell, cell, cell);
  g.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText(caption, w / 2, w + 18);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('no blob'))), 'image/png'));
}
