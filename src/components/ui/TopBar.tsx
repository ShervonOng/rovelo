import type { ReactNode } from 'react';
import { ChevronLeft, X } from 'lucide-react';
import { color, space, touch } from '@/design/tokens';
import { Text } from './Text';
import { haptic } from '@/lib/haptics';

export function IconButton({
  label,
  onClick,
  children,
  glass = true,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  glass?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        haptic('light');
        onClick();
      }}
      style={{
        width: touch.min,
        height: touch.min,
        borderRadius: touch.min / 2,
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
        background: glass ? color.surface : 'transparent',
        boxShadow: glass ? `inset 0 0 0 1px ${color.hairline}` : undefined,
        backdropFilter: glass ? 'blur(14px)' : undefined,
        WebkitBackdropFilter: glass ? 'blur(14px)' : undefined,
        color: color.text,
      }}
    >
      {children}
    </button>
  );
}

/** Back (or close) on the left, serif title, optional action on the right. */
export function TopBar({
  title,
  onBack,
  close,
  right,
}: {
  title?: string;
  onBack?: () => void;
  close?: boolean;
  right?: ReactNode;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: space.sm, minHeight: touch.min, marginBottom: space.md }}>
      {onBack ? (
        <IconButton label={close ? 'Close' : 'Back'} onClick={onBack}>
          {close ? <X size={20} strokeWidth={1.75} /> : <ChevronLeft size={22} strokeWidth={1.75} />}
        </IconButton>
      ) : null}
      <div style={{ flex: 1, minWidth: 0 }}>
        {title ? (
          <Text variant="heading" as="h1" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {title}
          </Text>
        ) : null}
      </div>
      {right}
    </div>
  );
}
