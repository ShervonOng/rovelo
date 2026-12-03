import { useEffect } from 'react';
import { motion as m } from 'motion/react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { color, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import type { RouteOf } from '@/app/navigation/routes';
import { useDevice } from '@/store/appStore';
import { PRODUCTS } from './catalog';
import { ProductArt } from './components/ProductArt';

const FEEDBACK_MS = 2000; // 1.5 s feedback + 0.5 s extra hold

/** "Successful pairing" — held for 2 s (or tap) before going to the next page. */
export function PairedScreen({ route }: { route: RouteOf<'paired'> }) {
  const vp = useAppViewport();
  const finishFlow = useNav((s) => s.finishFlow);
  const device = useDevice(route.deviceId);
  const next = () => finishFlow({ name: 'tracking', deviceId: route.deviceId });

  useEffect(() => {
    const t = setTimeout(next, FEEDBACK_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!device) return null;
  const size = Math.min(vp.width * 0.5, 200);

  return (
    <Screen scroll={false} warmth={0.85} center>
      <button type="button" onClick={next} aria-label="Continue" style={{ position: 'absolute', inset: 0, zIndex: 1 }} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space.xl, textAlign: 'center' }}>
        <div style={{ position: 'relative', width: size, height: size, display: 'grid', placeItems: 'center' }}>
          <m.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 16 }}
            style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(255,255,255,0.18)', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.8)' }}
          />
          <ProductArt kind={device.product} size={size * 0.56} />
          <m.svg width={56} height={56} viewBox="0 0 56 56" style={{ position: 'absolute', right: -4, bottom: 4 }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.35, type: 'spring', stiffness: 300, damping: 14 }}>
            <circle cx="28" cy="28" r="26" fill={color.success} />
            <m.path d="M17 29 l7 7 l15 -16" fill="none" stroke={color.onSuccess} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.55, duration: 0.4 }} />
          </m.svg>
        </div>
        <m.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Text variant="display" align="center">
            {PRODUCTS[device.product].name} is paired
          </Text>
          <Text color={color.text} align="center" style={{ marginTop: space.xs, opacity: 0.85 }}>
            Device ID {device.code} · tap to continue
          </Text>
        </m.div>
      </div>
    </Screen>
  );
}
