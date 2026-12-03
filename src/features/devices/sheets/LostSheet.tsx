import { useEffect, useState } from 'react';
import { BellRing, Lock, Mail, MessageSquareText, Phone } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Row, RowGroup, TextArea, TextField, Toggle } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { color, radius, space } from '@/design/tokens';
import { useApp } from '@/store/appStore';
import { haptic } from '@/lib/haptics';
import type { Device } from '../types';

export const DEFAULT_LOST_MESSAGE = 'This item is lost, please call me';

type Step = 'phone' | 'message' | 'review' | 'status';

/**
 * Lost mode, one decision per step:
 *   1. Phone number (optional) → 2. Message for the finder (owner-only) →
 *   3. Review: notify-when-found, email updates, summary → Activate.
 * Once active, the same sheet shows the status with Edit / Turn off.
 */
export function LostSheet({ device, open, onClose }: { device: Device; open: boolean; onClose: () => void }) {
  const user = useApp((s) => s.user);
  const setLost = useApp((s) => s.setLost);

  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string>();
  const [message, setMessage] = useState('');
  const [notify, setNotify] = useState(true);
  const [email, setEmail] = useState(true);

  // Start each opening fresh — or from the saved settings when editing.
  useEffect(() => {
    if (!open) return;
    const l = device.lost;
    setStep(l ? 'status' : 'phone');
    setPhone(l?.phone ?? '');
    setMessage(l && l.message !== DEFAULT_LOST_MESSAGE ? l.message : '');
    setNotify(l?.notifyWhenFound ?? true);
    setEmail(l?.emailUpdates ?? true);
    setPhoneError(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const finalMessage = message.trim() || DEFAULT_LOST_MESSAGE;

  const nextFromPhone = (skip = false) => {
    if (skip) setPhone('');
    else if (phone.trim() && phone.replace(/\D/g, '').length < 8) return setPhoneError('Check the number — it looks too short');
    setStep('message');
  };

  const activate = () => {
    setLost(device.id, {
      phone: phone.trim() || undefined,
      message: finalMessage,
      notifyWhenFound: notify,
      emailUpdates: email,
      activatedAt: device.lost?.activatedAt ?? Date.now(),
    });
    haptic('success');
    toast(device.lost ? 'Lost mode updated' : `Lost mode is on for ${device.name}`);
    onClose();
  };

  // ── Status (already active) ─────────────────────────────
  if (step === 'status' && device.lost) {
    const l = device.lost;
    return (
      <Sheet open={open} onClose={onClose} title="Lost mode is on" subtitle={`Anyone who finds ${device.name} will see your message.`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
          <Summary phone={l.phone} message={l.message} />
          <RowGroup title="Updates">
            <Row icon={<BellRing size={18} />} label="Notify when found" value={l.notifyWhenFound ? 'On' : 'Off'} />
            <Row icon={<Mail size={18} />} label="Email updates" value={l.emailUpdates ? 'On' : 'Off'} />
          </RowGroup>
          <div style={{ display: 'flex', flexDirection: 'column', gap: space.xs }}>
            <Button variant="glass" onClick={() => setStep('phone')}>
              Edit details
            </Button>
            <Button
              variant="text"
              onClick={() => {
                setLost(device.id, null);
                toast('Lost mode turned off');
                onClose();
              }}
            >
              Turn off Lost mode
            </Button>
          </div>
        </div>
      </Sheet>
    );
  }

  // ── Step 1 · phone (optional) ───────────────────────────
  if (step === 'phone') {
    return (
      <Sheet
        open={open}
        onClose={onClose}
        onBack={device.lost ? () => setStep('status') : undefined}
        title="Add your phone number"
        subtitle="Optional — shown to whoever finds it so they can call you."
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.md }}>
          <StepDots at={0} />
          <TextField
            label="Phone number"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(v) => (setPhone(v), setPhoneError(undefined))}
            placeholder="+65 9123 4567"
            error={phoneError}
          />
          <Button onClick={() => nextFromPhone()}>{phone.trim() ? 'Continue' : 'Continue without number'}</Button>
          {phone.trim() ? (
            <Button variant="text" onClick={() => nextFromPhone(true)}>
              Skip
            </Button>
          ) : null}
        </div>
      </Sheet>
    );
  }

  // ── Step 2 · message for the finder ─────────────────────
  if (step === 'message') {
    return (
      <Sheet open={open} onClose={onClose} onBack={() => setStep('phone')} title="Message for the finder" subtitle={`Shown when someone finds ${device.name}.`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.md }}>
          <StepDots at={1} />
          <TextArea label="Your message" value={message} onChange={setMessage} placeholder={DEFAULT_LOST_MESSAGE} rows={3} maxLength={120} />
          <div style={{ display: 'flex', gap: space.xs, alignItems: 'flex-start' }}>
            <Lock size={14} color={color.textMuted} style={{ marginTop: 3, flexShrink: 0 }} />
            <Text variant="caption" color={color.textMuted}>
              Only you can edit this message. People who find it can read it, but can’t change it.
            </Text>
          </div>
          <Button onClick={() => setStep('review')}>Continue</Button>
        </div>
      </Sheet>
    );
  }

  // ── Step 3 · review & activate ──────────────────────────
  return (
    <Sheet open={open} onClose={onClose} onBack={() => setStep('message')} title="Review and activate" subtitle={`Lost mode for ${device.name}.`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
        <StepDots at={2} />
        <RowGroup title="Updates">
          <Row
            icon={<BellRing size={18} />}
            label="Notify when found"
            detail="Alert on this phone the moment it’s seen"
            control={<Toggle label="Notify when found" on={notify} onChange={setNotify} />}
          />
          <Row
            icon={<Mail size={18} />}
            label="Email updates"
            detail={user?.email ? `Sent to ${user.email}` : 'Location updates by email'}
            control={<Toggle label="Email updates" on={email} onChange={setEmail} />}
          />
        </RowGroup>
        <Summary phone={phone.trim() || undefined} message={finalMessage} onEditPhone={() => setStep('phone')} onEditMessage={() => setStep('message')} />
        <Button onClick={activate}>{device.lost ? 'Save changes' : 'Activate'}</Button>
      </div>
    </Sheet>
  );
}

function Summary({ phone, message, onEditPhone, onEditMessage }: { phone?: string; message: string; onEditPhone?: () => void; onEditMessage?: () => void }) {
  return (
    <RowGroup title="Summary">
      <Row icon={<Phone size={18} />} label="Phone number" detail={phone ?? 'Not added'} onClick={onEditPhone} />
      <Row icon={<MessageSquareText size={18} />} label="Message" detail={`“${message}”`} onClick={onEditMessage} />
    </RowGroup>
  );
}

/** 3-step progress, so the user always knows how far along they are. */
function StepDots({ at }: { at: number }) {
  return (
    <div aria-label={`Step ${at + 1} of 3`} role="img" style={{ display: 'flex', gap: 6 }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{ height: 4, flex: 1, borderRadius: radius.pill, background: i <= at ? color.accent : 'rgba(255,255,255,0.16)', transition: 'background 200ms ease' }}
        />
      ))}
    </div>
  );
}
