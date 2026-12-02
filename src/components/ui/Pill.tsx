import { color, font, radius } from '@/design/tokens';

type Tone = 'connected' | 'away' | 'neutral';

const tones: Record<Tone, { bg: string; fg: string; dot: string }> = {
  connected: { bg: color.success, fg: color.onSuccess, dot: color.onSuccess },
  away: { bg: color.warning, fg: color.onWarning, dot: color.onWarning },
  neutral: { bg: 'rgba(255,255,255,0.16)', fg: color.text, dot: color.text },
};

export function Pill({ tone, children }: { tone: Tone; children: string }) {
  const t = tones[tone];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        height: 26,
        padding: '0 10px',
        borderRadius: radius.pill,
        background: t.bg,
        color: t.fg,
        fontFamily: font.sans,
        fontSize: 12,
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: 3, background: t.dot }} />
      {children}
    </span>
  );
}

export function StatusPill({ connected }: { connected: boolean }) {
  return connected ? <Pill tone="connected">Connected</Pill> : <Pill tone="away">Out of range</Pill>;
}
