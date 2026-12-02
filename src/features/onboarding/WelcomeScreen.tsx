import { motion as m } from 'motion/react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Wordmark } from '@/components/ui/Wordmark';
import { ProductArt } from '@/features/devices/components/ProductArt';
import { color, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';

/** Intro splash from the board: "Peace of mind, anywhere you go". */
export function WelcomeScreen() {
  const vp = useAppViewport();
  const push = useNav((s) => s.push);
  const stage = Math.min(vp.width * 0.82, vp.compactHeight ? 230 : 320);

  return (
    <Screen
      scroll={false}
      footer={
        <>
          <Button onClick={() => push({ name: 'register' })}>Get started</Button>
          <Button variant="text" onClick={() => push({ name: 'signIn' })}>
            I already have an account
          </Button>
        </>
      }
    >
      <div style={{ paddingTop: space.md }}>
        <Wordmark size={26} />
      </div>

      {/* Hero: products drifting in a blurred orbit — "blurred sense of movement". */}
      <div style={{ flex: 1, display: 'grid', placeItems: 'center', minHeight: 0, overflow: 'hidden' }}>
        <div style={{ position: 'relative', width: stage, height: stage }}>
          {[1, 0.72, 0.44].map((f, i) => (
            <m.div
              key={f}
              aria-hidden
              animate={{ rotate: i % 2 ? -360 : 360 }}
              transition={{ duration: 40 + i * 12, repeat: Infinity, ease: 'linear' }}
              style={{
                position: 'absolute',
                inset: `${((1 - f) / 2) * 100}%`,
                borderRadius: '50%',
                border: `1px ${i === 1 ? 'solid' : 'dashed'} rgba(255,255,255,${0.14 + i * 0.05})`,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: -3,
                  left: '50%',
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  background: i === 1 ? color.accent : 'rgba(255,255,255,0.6)',
                }}
              />
            </m.div>
          ))}
          <m.div
            animate={{ y: [0, -10, 0], rotate: [-6, 2, -6] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ position: 'absolute', left: '14%', top: '22%', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.35))' }}
          >
            <ProductArt kind="nabi" size={stage * 0.42} />
          </m.div>
          <m.div
            animate={{ y: [0, 12, 0], rotate: [8, -4, 8] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
            style={{ position: 'absolute', right: '10%', bottom: '14%', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.35))' }}
          >
            <ProductArt kind="quicpin" size={stage * 0.34} />
          </m.div>
          {/* motion-blur streak */}
          <div
            aria-hidden
            style={{
              position: 'absolute',
              left: '20%',
              right: '8%',
              top: '58%',
              height: stage * 0.06,
              borderRadius: 99,
              background: 'linear-gradient(90deg, transparent, rgba(235,123,85,0.55), transparent)',
              filter: 'blur(10px)',
            }}
          />
        </div>
      </div>

      <m.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{ paddingBottom: space.md }}
      >
        <Text variant="display">
          Peace of mind,
          <br />
          <span style={{ fontStyle: 'italic', color: '#F3B49B' }}>anywhere you go</span>
        </Text>
        <Text color={color.textSecondary} style={{ marginTop: space.sm }}>
          Tracking made simple and beautiful.
        </Text>
      </m.div>
    </Screen>
  );
}
