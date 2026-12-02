import type { CSSProperties, ReactNode } from 'react';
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
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={() => {
        haptic('light');
        onClick();
      }}
      style={{ ...base, transition: 'transform 140ms ease, background 200ms ease', display: 'block', width: '100%' }}
      onPointerDown={(e) => {
        e.currentTarget.style.transform = 'scale(0.97)';
        e.currentTarget.style.background = color.surfacePressed;
      }}
      onPointerUp={(e) => {
        e.currentTarget.style.transform = '';
        e.currentTarget.style.background = '';
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.transform = '';
        e.currentTarget.style.background = '';
      }}
    >
      {children}
    </button>
  );
}
