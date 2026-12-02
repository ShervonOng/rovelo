import { useEffect, useRef, useState } from 'react';
import { motion as m } from 'motion/react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { TopBar } from '@/components/ui/TopBar';
import { color, font, radius, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import type { RouteOf } from '@/app/navigation/routes';
import { haptic } from '@/lib/haptics';
import { PRODUCTS } from './catalog';
import { ProductArt } from './components/ProductArt';

const HOLD_MS = 5000;

/**
 * "Set up Quicpin / Nabi". The art is interactive and rehearses the physical
 * gesture: tap Quicpin to pull its tab, press-and-hold Nabi for 5 s.
 */
export function SetupScreen({ route }: { route: RouteOf<'setup'> }) {
  const vp = useAppViewport();
  const { back, push } = useNav();
  const p = PRODUCTS[route.product];
  const isNabi = route.product === 'nabi';
  const art = vp.compactHeight ? 140 : Math.min(200, vp.width * 0.46);

  const [tabPulled, setTabPulled] = useState(false);
  const [hold, setHold] = useState(0);
  const raf = useRef<number | undefined>(undefined);
  const start = useRef(0);

  const search = () => push({ name: 'searching', product: route.product });

  const beginHold = () => {
    if (!isNabi) return;
    start.current = performance.now();
    haptic('medium');
    const tick = () => {
      const pct = Math.min(1, (performance.now() - start.current) / HOLD_MS);
      setHold(pct);
      if (pct >= 1) {
        haptic('success');
        search();
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const endHold = () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    if (hold < 1) setHold(0);
  };
  useEffect(() => () => {
    if (raf.current) cancelAnimationFrame(raf.current);
  }, []);

  const R = art / 2 + 14;
  const C = 2 * Math.PI * R;

  return (
    <Screen footer={<Button onClick={search}>Search for {p.name}</Button>}>
      <TopBar title={`Set up ${p.name}`} onBack={back} />

      <div style={{ display: 'grid', placeItems: 'center', padding: `${vp.compactHeight ? space.xs : space.xl}px 0` }}>
        <button
          type="button"
          aria-label={isNabi ? 'Press and hold to pair Nabi' : 'Tap to pull the Quicpin tab'}
          onClick={() => {
            if (!isNabi) {
              haptic('medium');
              setTabPulled((v) => !v);
            }
          }}
          onPointerDown={beginHold}
          onPointerUp={endHold}
          onPointerLeave={endHold}
          onContextMenu={(e) => e.preventDefault()}
          style={{ position: 'relative', width: art + 40, height: art + 40, display: 'grid', placeItems: 'center', touchAction: 'none', userSelect: 'none' }}
        >
          <svg width={art + 40} height={art + 40} style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }} aria-hidden>
            <circle cx={art / 2 + 20} cy={art / 2 + 20} r={R} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2" strokeDasharray="2 6" />
            {isNabi ? (
              <circle
                cx={art / 2 + 20}
                cy={art / 2 + 20}
                r={R}
                fill="none"
                stroke={color.accent}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - hold)}
              />
            ) : null}
          </svg>
          <m.div animate={{ scale: hold > 0 ? 0.94 : 1 }} transition={{ duration: 0.3 }} style={{ filter: 'drop-shadow(0 20px 28px rgba(0,0,0,0.35))' }}>
            <ProductArt kind={route.product} size={art} tabPulled={tabPulled} />
          </m.div>
        </button>
        <Text variant="caption" color={color.textMuted} style={{ marginTop: space.xs }}>
          {isNabi
            ? hold > 0
              ? `Keep holding… ${Math.ceil((1 - hold) * 5)}s`
              : 'Try it — press and hold the charm'
            : tabPulled
              ? 'Tab pulled — Quicpin is awake'
              : 'Try it — tap to pull the tab'}
        </Text>
      </div>

      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: space.sm }}>
        {p.setupSteps.map((s, i) => (
          <li key={s} style={{ display: 'flex', alignItems: 'center', gap: space.sm }}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: radius.pill,
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                fontFamily: font.serif,
                fontStyle: 'italic',
                fontSize: 16,
                background: 'rgba(255,255,255,0.12)',
                boxShadow: `inset 0 0 0 1px ${color.hairline}`,
              }}
            >
              {i + 1}
            </span>
            <Text color={color.textSecondary}>{s}</Text>
          </li>
        ))}
      </ol>
    </Screen>
  );
}
