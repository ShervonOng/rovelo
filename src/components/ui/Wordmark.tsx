import { color, font } from '@/design/tokens';

/** Rovelo wordmark: italic serif with an orbiting dot micro-graphic on the "o". */
export function Wordmark({ size = 28 }: { size?: number }) {
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'baseline',
        fontFamily: font.serif,
        fontStyle: 'italic',
        fontSize: size,
        fontVariationSettings: `'opsz' 144`,
        letterSpacing: '-0.02em',
        color: color.text,
        lineHeight: 1,
      }}
    >
      R
      <span style={{ position: 'relative' }}>
        o
        <span
          aria-hidden
          style={{
            position: 'absolute',
            inset: '-28% -30%',
            animation: 'rv-spin 6s linear infinite',
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              width: size * 0.16,
              height: size * 0.16,
              marginLeft: -size * 0.08,
              borderRadius: '50%',
              background: color.accent,
            }}
          />
        </span>
      </span>
      velo
    </span>
  );
}
