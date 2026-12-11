import { useEffect, useRef, useState } from 'react';
import { CircleCheck, Radio } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { toast } from '@/components/ui/Toast';
import { color, radius, space } from '@/design/tokens';
import { useApp } from '@/store/appStore';
import { haptic } from '@/lib/haptics';
import { PRODUCTS, firmwareOf, needsUpdate } from '../catalog';
import type { Device } from '../types';

/**
 * Tracker firmware update (Nabi / Quicpin), simulated over the air:
 * what's new → Update now → download progress → installing → up to date.
 * The tracker must be in range to receive the update.
 */
export function DeviceUpdateSheet({ device, open, onClose, onBack }: { device: Device; open: boolean; onClose: () => void; onBack?: () => void }) {
  const updateFirmware = useApp((s) => s.updateFirmware);
  const spec = PRODUCTS[device.product];
  const current = firmwareOf(device);
  const latest = spec.firmware.latest;
  const [progress, setProgress] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => () => clearInterval(timer.current), []);
  useEffect(() => {
    if (!open) {
      clearInterval(timer.current);
      setProgress(null);
      setChecking(false);
    }
  }, [open]);

  const start = () => {
    setProgress(0);
    timer.current = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(100, (p ?? 0) + 4 + Math.random() * 6);
        if (next >= 100) {
          clearInterval(timer.current);
          setTimeout(() => {
            updateFirmware(device.id);
            haptic('success');
            toast(`${device.name} is up to date`);
            setProgress(null);
          }, 500);
        }
        return next;
      });
    }, 120);
  };

  if (!needsUpdate(device)) {
    return (
      <Sheet open={open} onClose={onClose} title="Firmware version" onBack={onBack}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space.sm, textAlign: 'center', padding: `${space.md}px 0 ${space.xl}px` }}>
          <CircleCheck size={44} strokeWidth={1.5} color={color.success} />
          <Text variant="heading" align="center">
            You’re up to date
          </Text>
          <Text variant="caption" color={color.textMuted} align="center">
            {spec.name} firmware {current} is the latest version.
          </Text>
        </div>
        <Button
          variant="glass"
          disabled={checking}
          onClick={() => {
            setChecking(true);
            setTimeout(() => {
              setChecking(false);
              toast('No new updates');
            }, 1200);
          }}
        >
          {checking ? 'Checking…' : 'Check again'}
        </Button>
      </Sheet>
    );
  }

  return (
    <Sheet open={open} onClose={onClose} title="Firmware version" onBack={onBack} subtitle={`${spec.name} ${latest} is ready · ${device.name} has ${current}`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
        <div>
          <Text variant="micro" color={color.textMuted} style={{ marginBottom: space.xs }}>
            What’s new
          </Text>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: space.xs }}>
            {spec.firmware.notes.map((w) => (
              <li key={w} style={{ color: color.textSecondary }}>
                <Text color={color.textSecondary} as="span">
                  {w}
                </Text>
              </li>
            ))}
          </ul>
        </div>
        {progress !== null ? (
          <div aria-live="polite" style={{ display: 'flex', flexDirection: 'column', gap: space.xs }}>
            <div style={{ height: 8, borderRadius: radius.pill, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', borderRadius: radius.pill, background: color.accent, transition: 'width 120ms linear' }} />
            </div>
            <Text variant="caption" color={color.textMuted}>
              {progress < 100 ? `Sending to ${device.name}… ${Math.floor(progress)}%` : `Installing on ${device.name}…`}
            </Text>
          </div>
        ) : device.connected ? (
          <>
            <Text variant="caption" color={color.textMuted}>
              Keep {device.name} near your phone until it finishes.
            </Text>
            <Button onClick={start}>Update now</Button>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
            <div style={{ display: 'flex', gap: space.xs, alignItems: 'flex-start' }}>
              <Radio size={16} color={color.textMuted} style={{ marginTop: 2, flexShrink: 0 }} />
              <Text variant="caption" color={color.textMuted}>
                {device.name} is out of range. Bring it close to your phone to update.
              </Text>
            </div>
            <Button disabled>Update now</Button>
          </div>
        )}
      </div>
    </Sheet>
  );
}
