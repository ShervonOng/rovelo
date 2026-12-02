import { color, font } from '@/design/tokens';

/** Micro-graphic battery gauge (board shows "100%" beside a battery glyph). */
export function Battery({ pct, tint = color.textSecondary }: { pct: number; tint?: string }) {
  const low = pct <= 20;
  const fill = low ? color.danger : tint;
  return (
    <span
      aria-label={`Battery ${pct} percent`}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: font.sans, fontSize: 12, fontWeight: 600, color: tint }}
    >
      <svg width="22" height="11" viewBox="0 0 22 11" aria-hidden>
        <rect x="0.5" y="0.5" width="18" height="10" rx="3" fill="none" stroke={tint} strokeOpacity="0.7" />
        <rect x="2" y="2" width={Math.max(1.5, (pct / 100) * 15)} height="7" rx="1.6" fill={fill} />
        <rect x="19.6" y="3.5" width="1.8" height="4" rx="0.9" fill={tint} fillOpacity="0.7" />
      </svg>
      {pct}%
    </span>
  );
}
