import { Text } from '@/components/ui/Text';
import { color, space, touch } from '@/design/tokens';

export function AuthDivider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: space.sm }} aria-hidden>
      <span style={{ flex: 1, height: 1, background: color.hairline }} />
      <Text variant="caption" as="span" color={color.textMuted}>
        or
      </Text>
      <span style={{ flex: 1, height: 1, background: color.hairline }} />
    </div>
  );
}

export function AuthSwitch({ prompt, action, onClick }: { prompt: string; action: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} style={{ minHeight: touch.min, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
      <Text variant="caption" as="span" color={color.textSecondary}>
        {prompt}
      </Text>
      <Text variant="caption" as="span" style={{ fontWeight: 700, textDecoration: 'underline' }}>
        {action}
      </Text>
    </button>
  );
}
