import type { CSSProperties, ReactNode } from 'react';
import { color, font, radius, space, touch } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { haptic } from '@/lib/haptics';

type Variant = 'primary' | 'glass' | 'text';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: Variant;
  icon?: ReactNode;
  disabled?: boolean;
  full?: boolean;
  style?: CSSProperties;
  ariaLabel?: string;
}

const variants: Record<Variant, CSSProperties> = {
  primary: { background: color.accent, color: color.onAccent, fontWeight: 700 },
  glass: {
    background: color.surfaceRaised,
    color: color.text,
    boxShadow: `inset 0 0 0 1px ${color.hairline}`,
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    fontWeight: 600,
  },
  text: { background: 'transparent', color: color.text, fontWeight: 600 },
};

/** One primary button per screen (Hick's law); 56px tall, full width in the thumb zone (Fitts's law). */
export function Button({ children, onClick, variant = 'primary', icon, disabled, full = true, style, ariaLabel }: ButtonProps) {
  const { typeScale } = useAppViewport();
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => {
        haptic('light');
        onClick?.();
      }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: space.xs,
        width: full ? '100%' : undefined,
        minHeight: variant === 'text' ? touch.min : touch.primary,
        padding: `0 ${space.xl}px`,
        borderRadius: radius.pill,
        fontFamily: font.sans,
        fontSize: 16 * typeScale,
        letterSpacing: '0.01em',
        opacity: disabled ? 0.45 : 1,
        transition: 'transform 120ms ease, opacity 200ms ease',
        ...variants[variant],
        ...style,
      }}
      onPointerDown={(e) => (e.currentTarget.style.transform = 'scale(0.98)')}
      onPointerUp={(e) => (e.currentTarget.style.transform = '')}
      onPointerLeave={(e) => (e.currentTarget.style.transform = '')}
    >
      {icon}
      {children}
    </button>
  );
}
