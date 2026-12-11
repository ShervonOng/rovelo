import { useEffect, useState } from 'react';
import { Link2, Mail, Navigation, UserMinus } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { QrCode } from '@/components/ui/QrCode';
import { Row, RowGroup, Segmented, TextField } from '@/components/ui/Form';
import { Dropdown } from '@/components/ui/Dropdown';
import { BuzzRecorder } from './Buzz';
import { toast } from '@/components/ui/Toast';
import { color, font, radius, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useApp } from '@/store/appStore';
import { formatDistance, initials, plural } from '@/lib/format';
import type { Device } from '@/features/devices/types';
import type { Amigo } from './types';

export function AmigoAvatar({ amigo, size = 40 }: { amigo: Amigo; size?: number }) {
  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        display: 'grid',
        placeItems: 'center',
        background: amigo.tint,
        color: '#3A0E0D',
        fontWeight: 700,
        fontSize: size * 0.36,
        flexShrink: 0,
      }}
    >
      {initials(amigo.name)}
    </span>
  );
}

function sentAgo(ts: number, now = Date.now()) {
  const m = Math.round((now - ts) / 60000);
  if (m < 1) return 'Sent just now';
  if (m < 60) return `Sent ${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `Sent ${h} h ago`;
  const d = Math.round(h / 24);
  return `Sent ${d} day${d === 1 ? '' : 's'} ago`;
}

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());

/** Invite an Amigo to the Find my Amigo Nabi — QR code or email request, into a group. */
export function InviteSheet({ device, open, onClose }: { device: Device; open: boolean; onClose: () => void }) {
  const user = useApp((s) => s.user);
  return (
    <Sheet open={open} onClose={onClose} title="Add Amigos" subtitle={`Connect through ${device.name} so you can find each other.`}>
      <InviteContent device={device} inviterName={user?.name ?? 'A friend'} />
    </Sheet>
  );
}

/** One Amigo: which group they're in, directions, and stop sharing. */
export function AmigoDetailSheet({ amigoId, device, open, onClose }: { amigoId: string | null; device: Device; open: boolean; onClose: () => void }) {
  const amigo = useApp((s) => s.amigos.find((a) => a.id === amigoId));
  const units = useApp((s) => s.settings.units);
  const groups = useApp((s) => s.groups);
  const setAmigoGroup = useApp((s) => s.setAmigoGroup);
  const removeAmigo = useApp((s) => s.removeAmigoFromDevice);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (open) setConfirm(false);
  }, [open]);
  if (!amigo) return null;
  return (
    <Sheet open={open} onClose={onClose} title={amigo.name} subtitle={[amigo.place, formatDistance(amigo.distanceM, units)].filter(Boolean).join(' · ')}>
      {confirm ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
          <Text color={color.textSecondary} style={{ marginBottom: space.sm }}>
            You and {amigo.name} will no longer see each other in Find my Amigo. You can invite them again any time.
          </Text>
          <Button
            style={{ background: color.danger, color: '#3A0E0D' }}
            onClick={() => {
              removeAmigo(device.id, amigo.id);
              toast(`Stopped sharing with ${amigo.name}`);
              onClose();
            }}
          >
            Stop sharing
          </Button>
          <Button variant="text" onClick={() => setConfirm(false)}>
            Keep sharing
          </Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
          <Button variant="glass" icon={<Navigation size={18} />} onClick={() => toast(`Opening directions to ${amigo.name}`)}>
            Directions
          </Button>
          <Dropdown
            label="Group"
            value={amigo.groupId ?? ''}
            onChange={(v) => {
              setAmigoGroup(amigo.id, v || undefined);
              toast(v ? `${amigo.name} moved to ${groups.find((g) => g.id === v)?.name}` : `${amigo.name} is now an individual Amigo`);
            }}
            options={[...groups.map((g) => ({ value: g.id, label: g.name })), { value: '', label: 'No group' }]}
          />
          <RowGroup>
            <Row icon={<UserMinus size={18} />} label="Stop sharing" danger onClick={() => setConfirm(true)} />
          </RowGroup>
        </div>
      )}
    </Sheet>
  );
}

export function PendingRequests({
  invites,
  onCancel,
  groupName,
}: {
  invites: NonNullable<Device['invites']>;
  onCancel: (id: string, email: string) => void;
  groupName?: (id?: string) => string | undefined;
}) {
  return (
    <RowGroup title="Pending requests">
      {invites.length ? (
        invites.map((inv) => (
          <Row
            key={inv.id}
            icon={<Mail size={18} />}
            label={inv.email}
            detail={[groupName?.(inv.groupId), sentAgo(inv.sentAt), 'waiting for reply'].filter(Boolean).join(' · ')}
            control={
              <button
                type="button"
                onClick={() => onCancel(inv.id, inv.email)}
                aria-label={`Cancel request to ${inv.email}`}
                style={{ minHeight: 40, padding: '0 14px', borderRadius: radius.pill, background: color.surface, boxShadow: `inset 0 0 0 1px ${color.hairline}`, fontWeight: 600, fontSize: 13, flexShrink: 0 }}
              >
                Cancel
              </button>
            }
          />
        ))
      ) : (
        <Row label="No pending requests" detail="Requests you send by email show up here until they’re accepted." />
      )}
    </RowGroup>
  );
}

function InviteContent({ device, inviterName }: { device: Device; inviterName: string }) {
  const vp = useAppViewport();
  const sendInvite = useApp((s) => s.sendInvite);
  const addAmigo = useApp((s) => s.addAmigoToDevice);
  const amigos = useApp((s) => s.amigos);
  const groups = useApp((s) => s.groups);
  const createGroup = useApp((s) => s.createGroup);
  const setAmigoGroup = useApp((s) => s.setAmigoGroup);

  // Step 1 on this page: which group should the new Amigo join?
  type GroupMode = 'existing' | 'new' | 'none';
  const [mode, setMode] = useState<GroupMode>(groups.length ? 'existing' : 'none');
  const [groupId, setGroupId] = useState(groups[0]?.id ?? '');
  const [newGroup, setNewGroup] = useState('');
  const [newBuzz, setNewBuzz] = useState<number[] | undefined>();
  const [groupError, setGroupError] = useState<string>();

  /** Resolves the chosen group (creating a new one if needed). `false` = not ready yet. */
  const resolveGroup = (): string | undefined | false => {
    if (mode === 'none') return undefined;
    if (mode === 'existing') return groupId || undefined;
    if (!newGroup.trim()) {
      setGroupError('Name your new group first');
      return false;
    }
    return createGroup(newGroup, newBuzz);
  };

  // Mockup only: tapping the QR code simulates a friend scanning it, so the
  // "already shared" flow can be previewed. A real build connects when the
  // friend's app opens the invite link.
  const simulateScan = () => {
    const next = amigos.find((a) => !(device.amigoIds ?? []).includes(a.id));
    if (!next) return toast('Everyone in your contacts is already connected');
    const g = resolveGroup();
    if (g === false) return;
    setAmigoGroup(next.id, g);
    addAmigo(device.id, next.id);
    toast(`${next.name} scanned your code — you’re now Amigos`);
  };
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const chosenGroup = mode === 'existing' ? groups.find((g) => g.id === groupId)?.name : mode === 'new' ? newGroup.trim() : '';
  const link = `rovelo://amigo/invite/${device.code}?from=${encodeURIComponent(inviterName)}${chosenGroup ? `&group=${encodeURIComponent(chosenGroup)}` : ''}`;
  const qrSize = Math.min(180, vp.contentWidth * 0.46);

  const send = () => {
    const v = email.trim();
    if (!isEmail(v)) return setError('Enter your friend’s email');
    if ((device.invites ?? []).some((i) => i.email.toLowerCase() === v.toLowerCase())) return setError('You’ve already sent them a request');
    const g = resolveGroup();
    if (g === false) return;
    sendInvite(device.id, v, g);
    toast(`Request sent to ${v}`);
    setEmail('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: space.xl }}>
      {/* Group — decided first, applies to both QR and email invites */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
        <Text variant="micro" color={color.textMuted} style={{ paddingLeft: space.xxs }}>
          Add to a group
        </Text>
        <Segmented<GroupMode>
          label="Add to a group"
          value={mode}
          onChange={(m) => {
            setMode(m);
            setGroupError(undefined);
          }}
          options={[
            { value: 'existing', label: 'Existing', disabled: !groups.length },
            { value: 'new', label: 'New group' },
            { value: 'none', label: 'No group' },
          ]}
        />
        {mode === 'existing' ? (
          <Dropdown
            label="Group"
            value={groupId}
            onChange={setGroupId}
            options={groups.map((g) => {
              const n = amigos.filter((a) => a.groupId === g.id).length;
              return { value: g.id, label: g.name, detail: plural(n, 'Amigo') };
            })}
          />
        ) : null}
        {mode === 'new' ? (
          <>
            <TextField
              label="New group name"
              hideLabel
              value={newGroup}
              onChange={(v) => (setNewGroup(v), setGroupError(undefined))}
              placeholder="Name your group, e.g. Weekend hikers"
              error={groupError}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: space.xs, marginTop: space.xs }}>
              <Text variant="caption" color={color.textSecondary} style={{ paddingLeft: space.xxs }}>
                Unique buzz <span style={{ color: color.textMuted }}>· optional</span>
              </Text>
              <BuzzRecorder value={newBuzz} onChange={setNewBuzz} />
            </div>
          </>
        ) : null}
        {mode === 'none' ? (
          <Text variant="caption" color={color.textMuted} style={{ paddingLeft: space.xxs }}>
            They’ll be added as an individual Amigo.
          </Text>
        ) : null}
        {!groups.length && mode !== 'new' ? (
          <Text variant="caption" color={color.textMuted} style={{ paddingLeft: space.xxs }}>
            No groups yet — choose “New group” to start one.
          </Text>
        ) : null}
      </section>

      {/* QR code */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: space.xs }}>
        <Text variant="micro" color={color.textMuted} style={{ paddingLeft: space.xxs }}>
          Scan to connect
        </Text>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: space.md,
            padding: space.md,
            borderRadius: radius.md,
            background: color.surface,
            boxShadow: `inset 0 0 0 1px ${color.hairline}`,
          }}
        >
          <button
            type="button"
            onClick={simulateScan}
            aria-label={`QR code to connect with ${device.name}. Tap to simulate a friend scanning it`}
            style={{ borderRadius: radius.sm, overflow: 'hidden', flexShrink: 0, lineHeight: 0 }}
          >
            <QrCode value={link} size={qrSize} label={`QR code to connect with ${device.name}`} />
          </button>
          <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm, minWidth: 0 }}>
            <Text variant="caption" color={color.textSecondary}>
              Ask a friend to scan this with their phone camera.
            </Text>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link);
                  toast('Invite link copied');
                } catch {
                  toast('Invite link ready to share');
                }
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 40, alignSelf: 'flex-start', padding: '0 14px', borderRadius: radius.pill, background: color.surfaceRaised, boxShadow: `inset 0 0 0 1px ${color.hairline}`, fontFamily: font.sans, fontWeight: 600, fontSize: 13 }}
            >
              <Link2 size={15} />
              Copy link
            </button>
          </div>
        </div>
      </section>

      {/* Email request */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
        <Text variant="micro" color={color.textMuted} style={{ paddingLeft: space.xxs }}>
          Or invite by email
        </Text>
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
      </section>

    </div>
  );
}
