import type { ReactNode } from 'react';
import { motion as m } from 'motion/react';

/**
 * The live-tracking ring ("Ring size changes depending on how close you are").
 * `closeness` 0 → wide ring, faint glow; 1 → the ring tightens around the
 * product while a white radial glow from the product grows.
 * `searching` swaps to outward radar pulses for the pairing screen.
 */
export function ProximityRings({
  size,
  closeness = 0.5,
  searching = false,
  children,
}: {
  size: number;
  closeness?: number;
  searching?: boolean;
  children?: ReactNode;
}) {
  // Nearer → the ring closes in on the product (but never touches it) …
  const core = size * (0.94 - closeness * 0.48);
  // … while a soft white glow spreads out from the product.
  const glow = size * (0.32 + closeness * 0.78);
  const glowOpacity = 0.25 + closeness * 0.6;
  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'grid', placeItems: 'center' }}>
      {/* static guide rings — micro graphic */}
      {[1, 0.74, 0.5].map((f) => (
        <div
          key={f}
          aria-hidden
          style={{
            position: 'absolute',
            width: size * f,
            height: size * f,
            borderRadius: '50%',
            border: '1px dashed rgba(255,255,255,0.18)',
          }}
        />
      ))}

      {searching ? (
        [0, 1, 2].map((i) => (
          <m.div
            key={i}
            aria-hidden
            initial={{ scale: 0.3, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ duration: 2.4, delay: i * 0.8, repeat: Infinity, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: size,
              height: size,
              borderRadius: '50%',
              border: '2px solid rgba(255,255,255,0.7)',
            }}
          />
        ))
      ) : (
        <>
          <m.div
            aria-hidden
            animate={{ width: glow, height: glow, opacity: glowOpacity }}
            transition={{ type: 'spring', stiffness: 60, damping: 18 }}
            style={{
              position: 'absolute',
              borderRadius: '50%',
              background: 'radial-gradient(closest-side, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.32) 40%, rgba(255,255,255,0) 100%)',
              pointerEvents: 'none',
            }}
          />
          <m.div
            aria-hidden
            animate={{ width: core, height: core }}
            transition={{ type: 'spring', stiffness: 80, damping: 18 }}
            style={{
              position: 'absolute',
              borderRadius: '50%',
              boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.85), 0 0 40px rgba(255,255,255,0.14)',
            }}
          />
          <m.div
            aria-hidden
            animate={{ width: [core, core * 1.18], height: [core, core * 1.18], opacity: [0.5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
            style={{ position: 'absolute', borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.8)' }}
          />
        </>
      )}
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
}
