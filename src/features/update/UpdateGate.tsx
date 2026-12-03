import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion as m } from 'motion/react';
import { ArrowDownToLine, ChevronLeft } from 'lucide-react';
import { Backdrop } from '@/components/ui/Backdrop';
import { Wordmark } from '@/components/ui/Wordmark';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { color, radius, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useSystemChromeColor } from '@/lib/systemChrome';
import { haptic } from '@/lib/haptics';
import type { VersionPolicy } from '@/services/appConfig/AppConfigService';

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Forced update. Shown at launch when the installed version is below the
 * minimum the server allows. There is no way past it except updating:
 * no close button, no back, no tap-outside.
 */
export function UpdateGate({ installed, policy, onUpdated }: { installed: string; policy: VersionPolicy; onUpdated: () => void }) {
  const [inStore, setInStore] = useState(false);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <AnimatePresence initial={false}>
        {inStore ? (
          <m.div key="store" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.45, ease }} style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
            <StoreScreen policy={policy} onBack={() => setInStore(false)} onOpen={onUpdated} />
          </m.div>
        ) : null}
      </AnimatePresence>
      <Required installed={installed} policy={policy} onUpdate={() => setInStore(true)} />
    </div>
  );
}

function Required({ installed, policy, onUpdate }: { installed: string; policy: VersionPolicy; onUpdate: () => void }) {
  const vp = useAppViewport();
  const store = vp.os === 'android' ? 'Google Play' : 'the App Store';
  return (
    <div role="alertdialog" aria-modal aria-labelledby="update-title" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
      <Backdrop intensity={1.3} />
      <div style={{ position: 'relative', flex: 1, display: 'grid', placeItems: 'center', paddingTop: vp.insets.top }}>
        <Wordmark size={40} />
      </div>
      <m.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease, delay: 0.15 }}
        style={{
          position: 'relative',
          margin: `0 ${vp.gutter}px`,
          marginBottom: vp.insets.bottom + space.lg,
          padding: space.xl,
          borderRadius: radius.lg,
          background: 'rgba(255,255,255,0.08)',
          boxShadow: `inset 0 0 0 1px ${color.hairline}`,
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          display: 'flex',
          flexDirection: 'column',
          gap: space.md,
        }}
      >
        <span style={{ width: 48, height: 48, borderRadius: 24, display: 'grid', placeItems: 'center', background: color.accent, color: color.onAccent }}>
          <ArrowDownToLine size={22} />
        </span>
        <Text variant="title" id="update-title">
          Time for an update
        </Text>
        <Text color={color.textSecondary}>
          This version of Rovelo is no longer supported. Update to keep finding your things and pairing new devices.
        </Text>
        <Text variant="caption" color={color.textMuted}>
          You have {installed} · Latest {policy.latestVersion}
        </Text>
        <div style={{ marginTop: space.xs }}>
          <Button
            onClick={() => {
              haptic('light');
              onUpdate();
            }}
          >
            {vp.os === 'android' ? 'Update on Google Play' : 'Update on the App Store'}
          </Button>
        </div>
        <Text variant="caption" color={color.textMuted} align="center">
          Rovelo will open once it’s updated from {store}.
        </Text>
      </m.div>
    </div>
  );
}

/** A simulated store listing — dark, neutral, and labelled as a simulation. */
function StoreScreen({ policy, onBack, onOpen }: { policy: VersionPolicy; onBack: () => void; onOpen: () => void }) {
  const vp = useAppViewport();
  const bg = '#121212';
  useSystemChromeColor(bg);
  const [progress, setProgress] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  const update = () => {
    setProgress(0);
    timer.current = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(100, (p ?? 0) + 5 + Math.random() * 7);
        if (next >= 100) {
          clearInterval(timer.current);
          setTimeout(() => {
            setDone(true);
            setProgress(null);
            haptic('success');
          }, 350);
        }
        return next;
      });
    }, 110);
  };

  const pill = { minWidth: 84, height: 34, padding: '0 18px', borderRadius: 17, fontWeight: 700, fontSize: 14, display: 'grid', placeItems: 'center' } as const;

  return (
    <div style={{ position: 'absolute', inset: 0, background: bg, color: '#fff', paddingTop: vp.insets.top + space.sm, paddingLeft: vp.gutter, paddingRight: vp.gutter }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 48 }}>
        <button type="button" onClick={onBack} aria-label="Back" style={{ display: 'flex', alignItems: 'center', gap: 2, color: 'rgba(255,255,255,0.75)', fontSize: 15, minHeight: 44 }}>
          <ChevronLeft size={22} /> {vp.os === 'android' ? 'Google Play' : 'App Store'}
        </button>
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', padding: '4px 10px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.18)' }}>
          Simulated
        </span>
      </div>

      <div style={{ display: 'flex', gap: space.md, alignItems: 'center', marginTop: space.lg }}>
        <span style={{ width: 92, height: 92, borderRadius: 22, background: 'linear-gradient(150deg, #6C2D24, #3A0E0D)', display: 'grid', placeItems: 'center', flexShrink: 0, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.12)' }}>
          <span style={{ fontFamily: "'Fraunces Variable', serif", fontStyle: 'italic', fontSize: 46, color: '#EB7B55', lineHeight: 1 }}>R</span>
        </span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>Rovelo</div>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.55)', marginTop: 2 }}>Keep track of what matters</div>
          <div style={{ marginTop: space.sm, display: 'flex', alignItems: 'center', gap: space.sm }}>
            {done ? (
              <button type="button" onClick={onOpen} style={{ ...pill, background: '#EB7B55', color: '#3A0E0D' }}>
                Open
              </button>
            ) : progress !== null ? (
              <ProgressRing value={progress} />
            ) : (
              <button type="button" onClick={update} style={{ ...pill, background: '#fff', color: '#121212' }}>
                Update
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={{ height: 1, background: 'rgba(255,255,255,0.1)', margin: `${space.xl}px 0 ${space.lg}px` }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <div style={{ fontSize: 18, fontWeight: 700 }}>What’s new</div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>Version {policy.latestVersion}</div>
      </div>
      <ul style={{ margin: `${space.sm}px 0 0`, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, color: 'rgba(255,255,255,0.75)', fontSize: 15, lineHeight: 1.45 }}>
        {policy.releaseNotes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </div>
  );
}

function ProgressRing({ value }: { value: number }) {
  const r = 14;
  const c = 2 * Math.PI * r;
  return (
    <svg width={34} height={34} viewBox="0 0 34 34" role="progressbar" aria-valuenow={Math.floor(value)} aria-valuemin={0} aria-valuemax={100} aria-label="Downloading update">
      <circle cx={17} cy={17} r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
      <circle cx={17} cy={17} r={r} fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform="rotate(-90 17 17)" style={{ transition: 'stroke-dashoffset 110ms linear' }} />
      <rect x={13} y={13} width={8} height={8} rx={1.5} fill="#fff" />
    </svg>
  );
}
