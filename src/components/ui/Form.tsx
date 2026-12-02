import { useId, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { color, font, radius, space, touch } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { Text } from './Text';
import { haptic } from '@/lib/haptics';

export function TextField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  autoComplete,
  trailing,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  trailing?: ReactNode;
  error?: string;
}) {
  const id = useId();
  const { typeScale } = useAppViewport();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: space.xs }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <label htmlFor={id}>
          <Text variant="caption" as="span" color={color.textSecondary}>
            {label}
          </Text>
        </label>
        {trailing}
      </div>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        onChange={(e) => onChange(e.target.value)}
        style={{
          height: touch.primary,
          padding: `0 ${space.md}px`,
          borderRadius: radius.sm + 4,
          border: 0,
          outline: 'none',
          background: color.surface,
          boxShadow: `inset 0 0 0 1px ${error ? color.danger : color.hairline}`,
          color: color.text,
          fontFamily: font.sans,
          fontSize: Math.max(16, 16 * typeScale), // ≥16 avoids iOS zoom-on-focus
        }}
      />
      {error ? (
        <Text variant="caption" color={color.danger}>
          {error}
        </Text>
      ) : null}
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => {
        haptic('light');
        onChange(!on);
      }}
      style={{
        width: 52,
        height: 32,
        borderRadius: 16,
        padding: 3,
        flexShrink: 0,
        background: on ? color.accent : 'rgba(255,255,255,0.2)',
        transition: 'background 200ms ease',
        display: 'flex',
        justifyContent: on ? 'flex-end' : 'flex-start',
      }}
    >
      <span
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          background: on ? color.onAccent : '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
        }}
      />
    </button>
  );
}

/** A settings row. Whole row is the hit target (≥ 56px). */
export function Row({
  icon,
  label,
  detail,
  value,
  onClick,
  control,
  danger,
}: {
  icon?: ReactNode;
  label: string;
  detail?: string;
  value?: string;
  onClick?: () => void;
  control?: ReactNode;
  danger?: boolean;
}) {
  const content = (
    <>
      {icon ? (
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            background: 'rgba(255,255,255,0.12)',
            color: danger ? color.danger : color.text,
          }}
        >
          {icon}
        </span>
      ) : null}
      <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
        <Text variant="label" as="span" color={danger ? color.danger : color.text} style={{ display: 'block' }}>
          {label}
        </Text>
        {detail ? (
          <Text variant="caption" as="span" color={color.textMuted} style={{ display: 'block', marginTop: 2 }}>
            {detail}
          </Text>
        ) : null}
      </span>
      {value ? (
        <Text variant="caption" as="span" color={color.textSecondary}>
          {value}
        </Text>
      ) : null}
      {control}
      {onClick && !control ? <ChevronRight size={18} color={color.textMuted} /> : null}
    </>
  );
  const style = {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    width: '100%',
    minHeight: touch.primary,
    padding: `${space.xs}px ${space.md}px`,
  } as const;
  return onClick ? (
    <button
      type="button"
      onClick={() => {
        haptic('light');
        onClick();
      }}
      style={style}
    >
      {content}
    </button>
  ) : (
    <div style={style}>{content}</div>
  );
}

/** Groups rows into a single glass card — chunks of ≤ 5 (Miller's law). */
export function RowGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: space.xs }}>
      {title ? (
        <Text variant="micro" color={color.textMuted} style={{ paddingLeft: space.xxs }}>
          {title}
        </Text>
      ) : null}
      <div
        style={{
          borderRadius: radius.md,
          background: color.surface,
          boxShadow: `inset 0 0 0 1px ${color.hairline}`,
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          overflow: 'hidden',
        }}
      >
        {Array.isArray(children)
          ? children.filter(Boolean).map((c, i) => (
              <div key={i} style={{ borderTop: i ? `1px solid ${color.hairline}` : undefined }}>
                {c}
              </div>
            ))
          : children}
      </div>
    </section>
  );
}

export function Radio({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden
      style={{
        width: 22,
        height: 22,
        borderRadius: 11,
        flexShrink: 0,
        boxShadow: `inset 0 0 0 ${selected ? 7 : 1.5}px ${selected ? color.accent : color.hairlineStrong}`,
        transition: 'box-shadow 160ms ease',
      }}
    />
  );
}
