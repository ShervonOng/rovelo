import type { ReactNode } from 'react';
import { motion as m } from 'motion/react';

/**
 * The live-tracking ring ("Ring size changes depending on how close you are").
 * `closeness` 0 → small, faint ring; 1 → ring fills the stage.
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
  const core = size * (0.34 + closeness * 0.6);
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
            animate={{ width: core, height: core }}
            transition={{ type: 'spring', stiffness: 80, damping: 18 }}
            style={{
              position: 'absolute',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 70%)',
              boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.85), 0 0 60px rgba(255,255,255,0.18)',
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
