import { useEffect, useRef, useState } from 'react';
import { CircleCheck } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { toast } from '@/components/ui/Toast';
import { color, radius, space } from '@/design/tokens';
import { useApp } from '@/store/appStore';
import { haptic } from '@/lib/haptics';

const WHATS_NEW = ['Smoother proximity ring while tracking', 'New Nabi gestures for music and slides', 'Longer battery life for Quicpin'];

/** Simulated over-the-air update: download progress, then "Up to date". */
export function SoftwareUpdateSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { appVersion, availableVersion, installUpdate } = useApp();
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
            installUpdate();
            haptic('success');
            toast('Rovelo is up to date');
            setProgress(null);
          }, 400);
        }
        return next;
      });
    }, 120);
  };

  if (!availableVersion) {
    return (
      <Sheet open={open} onClose={onClose} title="Software update">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space.sm, textAlign: 'center', padding: `${space.md}px 0 ${space.xl}px` }}>
          <CircleCheck size={44} strokeWidth={1.5} color={color.success} />
          <Text variant="heading" align="center">
            You’re up to date
          </Text>
          <Text variant="caption" color={color.textMuted} align="center">
            Rovelo {appVersion} is the latest version.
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
    <Sheet open={open} onClose={onClose} title="Software update" subtitle={`Rovelo ${availableVersion} is ready · you have ${appVersion}`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
        <div>
          <Text variant="micro" color={color.textMuted} style={{ marginBottom: space.xs }}>
            What’s new
          </Text>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: space.xs }}>
            {WHATS_NEW.map((w) => (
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
              {progress < 100 ? `Downloading… ${Math.floor(progress)}%` : 'Installing…'}
            </Text>
          </div>
        ) : (
          <Button onClick={start}>Update now</Button>
        )}
      </div>
    </Sheet>
  );
}
