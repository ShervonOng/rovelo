import { palette } from '@/design/tokens';

/**
 * "Blurred sense of movement" — two slow-drifting, heavily blurred colour
 * fields over the burgundy canvas. `warmth` (0–1) shifts the whole screen
 * toward terracotta; the tracking screen ties it to proximity.
 */
export function Backdrop({ warmth = 0, intensity = 1 }: { warmth?: number; intensity?: number }) {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: palette.burgundy }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: palette.terracotta,
          opacity: warmth * 0.92,
          transition: 'opacity 900ms ease',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '120%',
          aspectRatio: '1',
          left: '-35%',
          top: '-20%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${palette.terracotta} 0%, transparent 62%)`,
          opacity: 0.38 * intensity * (1 - warmth * 0.5),
          filter: 'blur(40px)',
          animation: 'rv-drift-a 18s ease-in-out infinite',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '110%',
          aspectRatio: '1',
          right: '-45%',
          bottom: '-25%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${palette.espresso} 0%, transparent 65%)`,
          opacity: 0.9 * intensity,
          filter: 'blur(36px)',
          animation: 'rv-drift-b 22s ease-in-out infinite',
        }}
      />
      {/* fine film grain for the nostalgic, printed feel */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.09, mixBlendMode: 'overlay' }}>
        <filter id="rv-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#rv-grain)" />
      </svg>
    </div>
  );
}
