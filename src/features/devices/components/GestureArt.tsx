import type { GestureCategory } from '../types';

/**
 * Original line illustrations for the gesture category tiles, drawn in the
 * same hand-line language as the setup linework: mint lines, one terracotta accent.
 */
const LINE = 'rgba(173,240,199,0.82)';
const SOFT = 'rgba(173,240,199,0.32)';
const ACCENT = '#EB7B55';

const s = (c: string, w = 2.4) => ({ fill: 'none', stroke: c, strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const;

export function GestureArt({ kind, width = 200 }: { kind: GestureCategory; width?: number }) {
  return (
    <svg viewBox="0 0 240 130" width={width} height={(width * 130) / 240} aria-hidden style={{ display: 'block', overflow: 'visible' }}>
      {kind === 'entertainment' ? <Entertainment /> : kind === 'social' ? <Social /> : <Productivity />}
    </svg>
  );
}

/** A screen with play, music in the air, two friends on a sofa watching. */
function Entertainment() {
  return (
    <g>
      {/* screen + stand */}
      <rect x={66} y={8} width={108} height={64} rx={10} {...s(LINE)} />
      <path d="M112 30 L134 40 L112 50 Z" {...s(ACCENT, 2.6)} fill="rgba(235,123,85,0.18)" />
      <path d="M108 72 L104 82 M132 72 L136 82 M98 82 H142" {...s(LINE)} />
      {/* sound waves */}
      <path d="M52 30 Q44 40 52 50 M42 24 Q30 40 42 56" {...s(SOFT)} />
      <path d="M188 30 Q196 40 188 50 M198 24 Q210 40 198 56" {...s(SOFT)} />
      {/* music note */}
      <path d="M206 6 V20 M206 6 L216 3 V16" {...s(ACCENT, 2.2)} />
      <circle cx={203} cy={21} r={3.4} {...s(ACCENT, 2.2)} />
      <circle cx={213} cy={17} r={3.4} {...s(ACCENT, 2.2)} />
      {/* sofa */}
      <path d="M40 128 V108 Q40 98 50 98 H190 Q200 98 200 108 V128" {...s(LINE)} />
      <path d="M30 128 V114 Q30 108 36 108 H44 M196 108 H204 Q210 108 210 114 V128" {...s(SOFT)} />
      {/* two heads + shoulders, from behind */}
      <circle cx={96} cy={92} r={10} {...s(LINE)} fill="rgba(58,14,13,0.9)" />
      <path d="M78 126 Q80 104 96 104 Q112 104 114 126" {...s(LINE)} fill="rgba(58,14,13,0.9)" />
      <circle cx={146} cy={90} r={11} {...s(LINE)} fill="rgba(58,14,13,0.9)" />
      <path d="M126 126 Q128 103 146 103 Q164 103 166 126" {...s(LINE)} fill="rgba(58,14,13,0.9)" />
      {/* a raised hand — cheering */}
      <path d="M160 108 L172 84 M168 82 L172 84 L174 79" {...s(LINE)} />
    </g>
  );
}

/** A phone with a photo post, hearts floating up, a chat bubble. */
function Social() {
  return (
    <g>
      <rect x={92} y={4} width={58} height={110} rx={12} {...s(LINE)} />
      <path d="M113 11 H129" {...s(SOFT)} />
      {/* photo */}
      <rect x={100} y={22} width={42} height={42} rx={6} {...s(LINE)} />
      <path d="M102 58 L114 44 L122 52 L128 46 L140 58" {...s(LINE)} />
      <circle cx={131} cy={32} r={3.5} {...s(SOFT)} />
      {/* like row */}
      <path d="M104 78 c0 -4 6 -5 6 0 c0 -5 6 -4 6 0 c0 4 -6 8 -6 8 c0 0 -6 -4 -6 -8 Z" {...s(ACCENT, 2)} fill="rgba(235,123,85,0.25)" />
      <path d="M122 78 H140 M104 94 H138 M104 102 H126" {...s(SOFT)} />
      {/* floating hearts */}
      <path d="M168 50 c0 -6 9 -7 9 0 c0 -7 9 -6 9 0 c0 6 -9 12 -9 12 c0 0 -9 -6 -9 -12 Z" {...s(ACCENT, 2.4)} fill="rgba(235,123,85,0.18)" />
      <path d="M190 22 c0 -4 6 -5 6 0 c0 -5 6 -4 6 0 c0 4 -6 8 -6 8 c0 0 -6 -4 -6 -8 Z" {...s(LINE, 2)} />
      <path d="M160 82 Q170 74 168 64 M198 44 Q204 36 200 30" {...s(SOFT)} strokeDasharray="2 5" />
      {/* chat bubble */}
      <path d="M30 44 Q30 30 44 30 H70 Q82 30 82 44 V52 Q82 64 70 64 H50 L38 74 L40 64 Q30 62 30 52 Z" {...s(LINE)} />
      <circle cx={46} cy={47} r={2.2} fill={LINE} />
      <circle cx={56} cy={47} r={2.2} fill={LINE} />
      <circle cx={66} cy={47} r={2.2} fill={LINE} />
      {/* sparkle */}
      <path d="M58 92 V104 M52 98 H64" {...s(SOFT)} />
    </g>
  );
}

/** A slide with a rising chart, a presenter pointing at it. */
function Productivity() {
  return (
    <g>
      {/* board + easel */}
      <rect x={28} y={8} width={130} height={80} rx={8} {...s(LINE)} />
      <path d="M93 88 V100 M70 124 L86 88 M116 124 L100 88" {...s(LINE)} />
      {/* bars */}
      <path d="M50 74 V60 M66 74 V52 M82 74 V56 M98 74 V42 M114 74 V36" {...s(SOFT, 6)} />
      {/* rising line */}
      <path d="M46 56 L64 46 L82 50 L100 32 L132 22" {...s(ACCENT, 2.6)} />
      <path d="M124 20 L132 22 L130 30" {...s(ACCENT, 2.6)} />
      <path d="M44 74 H140" {...s(LINE, 2)} />
      {/* presenter */}
      <circle cx={196} cy={42} r={11} {...s(LINE)} />
      <path d="M178 124 V84 Q178 64 196 64 Q214 64 214 84 V124" {...s(LINE)} />
      <path d="M182 74 L160 56" {...s(LINE)} />
      {/* laser dot */}
      <circle cx={146} cy={46} r={3.6} fill={ACCENT} />
      <path d="M158 54 L150 49" {...s(ACCENT, 1.6)} strokeDasharray="2 3" />
      {/* clicker in the other hand — a Nabi */}
      <rect x={210} y={92} width={14} height={16} rx={4} {...s(ACCENT, 2)} />
    </g>
  );
}
