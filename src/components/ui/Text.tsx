import type { CSSProperties, ElementType, ReactNode } from 'react';
import { color as c, type, type TypeVariant } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';

interface TextProps {
  variant?: TypeVariant;
  color?: string;
  as?: ElementType;
  italic?: boolean;
  align?: CSSProperties['textAlign'];
  style?: CSSProperties;
  children: ReactNode;
  id?: string;
}

/** Typography primitive — every string in the app goes through this so the scale stays consistent. */
export function Text({ variant = 'body', color = c.text, as, italic, align, style, children, id }: TextProps) {
  const { typeScale } = useAppViewport();
  const t = type[variant];
  const Tag = as ?? (variant === 'display' || variant === 'title' ? 'h1' : variant === 'heading' ? 'h2' : 'p');
  const isSerif = t.family.includes('Fraunces');
  return (
    <Tag
      id={id}
      style={{
        margin: 0,
        fontFamily: t.family,
        fontSize: Math.round(t.size * typeScale * 10) / 10,
        lineHeight: t.line,
        fontWeight: t.weight,
        fontStyle: italic ? 'italic' : undefined,
        // Fraunces optical size + a touch of "soft" for the nostalgic editorial feel.
        fontVariationSettings: isSerif ? `'opsz' ${Math.min(144, t.size * 2)}` : undefined,
        letterSpacing: variant === 'micro' ? '0.06em' : isSerif ? '-0.01em' : undefined,
        textTransform: variant === 'micro' ? 'uppercase' : undefined,
        color,
        textAlign: align,
        // avoid single-word last lines (widows)
        textWrap: isSerif ? 'balance' : 'pretty',
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}
