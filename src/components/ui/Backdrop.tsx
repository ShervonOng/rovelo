import { useEffect } from 'react';
import { mixHex, setSystemChromeColor } from '@/lib/systemChrome';
import { palette } from '@/design/tokens';

/**
 * "Blurred sense of movement" — two slow-drifting, heavily blurred colour
 * fields over the burgundy canvas. `warmth` (0–1) shifts the whole screen
 * toward terracotta; the tracking screen ties it to proximity.
 */
/** The drifting glows and grain fade out near the top and bottom edges, so each edge is one flat colour. */
const EDGE_FADE = 'linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)';

export function Backdrop({ warmth = 0, intensity = 1 }: { warmth?: number; intensity?: number }) {
  // Screen colour: burgundy warmed toward terracotta. Also the flat colour at the edges.
  const edge = mixHex(palette.burgundy, palette.terracotta, warmth * 0.92);
  useEffect(() => setSystemChromeColor(edge), [edge]);

  return (
    // The warm tint is painted as the layer's own background-colour (identical look to burgundy + a
    // terracotta overlay), because phone browsers colour their bars from background-colours, not overlays.
    <div aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: edge, transition: 'background-color 900ms ease' }}>
      {/* moving glows + grain, faded at the edges */}
      <div style={{ position: 'absolute', inset: 0, maskImage: EDGE_FADE, WebkitMaskImage: EDGE_FADE }}>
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
    </div>
  );
}
