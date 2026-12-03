import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight, Eye, EyeOff } from 'lucide-react';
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
  revealable,
  hideLabel,
}: {
  label: string;
  /** Keep the label for screen readers only (when a section heading already says it). */
  hideLabel?: boolean;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  trailing?: ReactNode;
  error?: string;
  /** Password fields: eye button inside the box toggles visibility. */
  revealable?: boolean;
}) {
  const id = useId();
  const { typeScale } = useAppViewport();
  const [revealed, setRevealed] = useState(false);
  const eye = revealable && type === 'password';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: space.xs }}>
      <div style={hideLabel ? { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' } : { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <label htmlFor={id}>
          <Text variant="caption" as="span" color={color.textSecondary}>
            {label}
          </Text>
        </label>
        {trailing}
      </div>
      <div style={{ position: 'relative', display: 'flex' }}>
      <input
        id={id}
        type={eye && revealed ? 'text' : type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        onChange={(e) => onChange(e.target.value)}
        style={{
          flex: 1,
          minWidth: 0,
          height: touch.primary,
          padding: `0 ${eye ? touch.min + space.xxs : space.md}px 0 ${space.md}px`,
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
      {eye ? (
        <button
          type="button"
          aria-label={revealed ? 'Hide password' : 'Show password'}
          aria-pressed={revealed}
          aria-controls={id}
          onClick={() => {
            haptic('light');
            setRevealed((v) => !v);
          }}
          style={{
            position: 'absolute',
            right: space.xxs,
            top: (touch.primary - touch.min) / 2,
            width: touch.min,
            height: touch.min,
            display: 'grid',
            placeItems: 'center',
            borderRadius: touch.min / 2,
            color: revealed ? color.text : color.textMuted,
          }}
        >
          {revealed ? <Eye size={20} strokeWidth={1.75} /> : <EyeOff size={20} strokeWidth={1.75} />}
        </button>
      ) : null}
      </div>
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
  avatar,
}: {
  icon?: ReactNode;
  /** The icon is a round avatar — drop the square tile behind it. */
  avatar?: boolean;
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
            // glyph icons sit on a soft tile; avatars (already round) sit bare
            background: avatar ? 'transparent' : 'rgba(255,255,255,0.12)',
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
export function RowGroup({ title, children, dividerAt, blockDividerOnly }: { title?: string; children: ReactNode; /** Index of the row that starts a new block; gets a stronger divider above it. */ dividerAt?: number; /** Hide the lines between rows, keeping only the block divider. */ blockDividerOnly?: boolean }) {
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
              <div
                key={(c as { key?: string | null })?.key ?? i}
                style={{ borderTop: !i ? undefined : i === dividerAt ? '2px solid rgba(255,255,255,0.32)' : blockDividerOnly ? undefined : `1px solid ${color.hairline}` }}
              >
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

/** Multi-line text box. Placeholder shows greyed default copy until the user types. */
export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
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
        {maxLength ? (
          <Text variant="caption" as="span" color={color.textMuted}>
            {value.length}/{maxLength}
          </Text>
        ) : null}
      </div>
      <textarea
        id={id}
        value={value}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={{
          resize: 'none',
          padding: space.md,
          borderRadius: radius.sm + 4,
          border: 0,
          outline: 'none',
          background: color.surface,
          boxShadow: `inset 0 0 0 1px ${color.hairline}`,
          color: color.text,
          fontFamily: font.sans,
          fontSize: Math.max(16, 16 * typeScale),
          lineHeight: 1.45,
        }}
      />
    </div>
  );
}

/** Native dropdown (opens the platform picker on phones), styled to match TextField. */
export function Select({
  label,
  value,
  onChange,
  options,
  hideLabel,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  hideLabel?: boolean;
}) {
  const id = useId();
  const { typeScale } = useAppViewport();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: space.xs }}>
      <label htmlFor={id} style={hideLabel ? { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' } : undefined}>
        <Text variant="caption" as="span" color={color.textSecondary}>
          {label}
        </Text>
      </label>
      <div style={{ position: 'relative' }}>
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: '100%',
            height: touch.primary,
            padding: `0 ${touch.min}px 0 ${space.md}px`,
            borderRadius: radius.sm + 4,
            border: 0,
            outline: 'none',
            appearance: 'none',
            WebkitAppearance: 'none',
            background: color.surface,
            boxShadow: `inset 0 0 0 1px ${color.hairline}`,
            color: color.text,
            fontFamily: font.sans,
            fontSize: Math.max(16, 16 * typeScale),
            cursor: 'pointer',
          }}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} style={{ color: '#1A1A1A' }}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={18} color={color.textSecondary} style={{ position: 'absolute', right: space.md, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
      </div>
    </div>
  );
}

/** Equal-width segmented choice (≤ 3 options). */
export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; disabled?: boolean }[];
}) {
  return (
    <div role="radiogroup" aria-label={label} style={{ display: 'flex', padding: 4, gap: 4, borderRadius: radius.pill, background: color.surface, boxShadow: `inset 0 0 0 1px ${color.hairline}` }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={o.disabled}
            onClick={() => {
              haptic('light');
              onChange(o.value);
            }}
            style={{
              flex: 1,
              minWidth: 0,
              height: 44,
              borderRadius: radius.pill,
              fontFamily: font.sans,
              fontWeight: 700,
              fontSize: 14,
              whiteSpace: 'nowrap',
              background: on ? color.accent : 'transparent',
              color: on ? color.onAccent : color.textSecondary,
              opacity: o.disabled ? 0.38 : 1,
              cursor: o.disabled ? 'default' : 'pointer',
              transition: 'background 200ms ease, color 200ms ease',
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
