import { useState, type CSSProperties, type ReactNode } from 'react';
import { color, radius } from '@/design/tokens';
import { haptic } from '@/lib/haptics';

interface GlassProps {
  children: ReactNode;
  style?: CSSProperties;
  onClick?: () => void;
  ariaLabel?: string;
  tone?: 'base' | 'raised';
}

/** Frosted tile from the board (white @ 20–25%, white hairline, 20 radius). */
export function Glass({ children, style, onClick, ariaLabel, tone = 'base' }: GlassProps) {
  const base: CSSProperties = {
    position: 'relative',
    borderRadius: radius.md,
    background: tone === 'raised' ? color.surfaceRaised : color.surface,
    boxShadow: `inset 0 0 0 1px ${color.hairline}`,
    backdropFilter: 'blur(18px) saturate(120%)',
    WebkitBackdropFilter: 'blur(18px) saturate(120%)',
    color: color.text,
    textAlign: 'left',
    ...style,
  };
  if (!onClick) return <div style={base}>{children}</div>;
  return (
    <PressableGlass base={base} onClick={onClick} ariaLabel={ariaLabel}>
      {children}
    </PressableGlass>
  );
}

/** Press feedback lives in state, so a caller's own background (e.g. an "active" highlight) is never overwritten. */
function PressableGlass({ base, onClick, ariaLabel, children }: { base: CSSProperties; onClick: () => void; ariaLabel?: string; children: ReactNode }) {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={() => {
        haptic('light');
        onClick();
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      style={{
        ...base,
        transition: 'transform 140ms ease, filter 200ms ease, background 200ms ease',
        display: 'block',
        width: '100%',
        transform: pressed ? 'scale(0.97)' : undefined,
        // darken slightly while pressed without replacing the background colour
        filter: pressed ? 'brightness(0.92)' : undefined,
      }}
    >
      {children}
    </button>
  );
}
