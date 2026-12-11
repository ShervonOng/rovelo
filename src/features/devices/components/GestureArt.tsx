import type { GestureCategory } from '../types';

/**
 * Doodle scenes for the gesture tiles — quirky single-weight line characters
 * using Nabi instead of a phone or remote. Cream lines, orange only on the
 * focal things (Nabi, play / like / next) and one shape behind each scene.
 * Colours come from CSS variables on the svg (see .ga-* in global.css).
 */
export function GestureArt({ kind, width = 246 }: { kind: GestureCategory; width?: number }) {
  return (
    <svg
      viewBox="0 0 300 170"
      width={width}
      height={(width * 170) / 300}
      aria-hidden
      style={{ display: 'block', overflow: 'visible', ['--ink' as string]: '#FFF1E6', ['--acc' as string]: '#EB7B55', ['--paper' as string]: '#5A2318' }}
    >
      {kind === 'entertainment' ? <Entertainment /> : kind === 'social' ? <Social /> : <Productivity />}
    </svg>
  );
}

/** Sprawled on a beanbag, legs up, tapping Nabi to start a show across the room. */
function Entertainment() {
  return (
    <g>
      <path className="ga-ac ga-bg" d="M28 160 C14 128 40 104 82 106 C120 108 150 120 152 146 C153 160 140 164 120 164 L40 164 C34 164 30 163 28 160Z" />
      <path className="ga-ln" d="M66 70 C62 86 70 106 92 118 C104 124 118 124 126 120" />
      <path className="ga-ln" d="M80 70 C88 80 96 96 112 104" />
      <path className="ga-ln" d="M74 80 C70 96 74 108 86 114" />
      <path className="ga-ln" d="M126 120 C140 110 150 96 160 82 L178 58" />
      <path className="ga-ln" d="M112 104 C126 96 138 84 146 70 L160 46" />
      <path className="ga-ln ga-pa" d="M176 60 C178 50 190 46 196 52 C200 56 192 62 182 64 Z" />
      <path className="ga-ln ga-pa" d="M158 48 C160 38 172 34 178 40 C182 44 174 50 164 52 Z" />
      <path className="ga-ln ga-pa" d="M60 66 C51 60 52 47 62 43 C72 38 85 44 84 56 C83 67 72 72 60 66Z" />
      <path className="ga-ln" d="M57 50 C60 38 70 36 74 41 C77 34 88 36 86 46" />
      <circle className="ga-dot" cx="70" cy="55" r="1.7" /><circle className="ga-dot" cx="78" cy="54" r="1.7" />
      <path className="ga-ln" d="M70 61 C73 64 77 63 79 60" />
      <path className="ga-ln" d="M82 78 C94 74 102 64 106 54" />
      <path className="ga-ln ga-pa" d="M102 56 C98 47 107 41 113 45 C117 49 114 57 106 58Z" />
      <rect className="ga-ac ga-ln" x="106" y="28" width="17" height="19" rx="5.5" /><circle className="ga-dot" cx="114.5" cy="37.5" r="2" />
      <path className="ga-ln" d="M129 27 L135 21 M131 36 L139 35 M101 25 L97 18" />
      <path className="ga-ln" strokeDasharray="2 7" d="M132 44 C160 22 186 22 204 34" />
      <rect className="ga-ln ga-pa" x="206" y="30" width="80" height="56" rx="8" />
      <path className="ga-ac ga-ln" d="M238 47 L255 58 L238 69 Z" />
      <path className="ga-ln" d="M238 86 L232 106 M254 86 L260 106 M224 106 H268" />
      <path className="ga-ln" d="M268 10 V23 M268 10 L279 7 V20" /><circle className="ga-ln" cx="265" cy="24" r="3" /><circle className="ga-ln" cx="276" cy="21" r="3" />
      <path className="ga-ln" d="M10 166 C60 162 120 168 180 164 C220 162 260 166 292 164" />
    </g>
  );
}

/** Double-tapping Nabi to like a post on a phone sitting on a stand. */
function Social() {
  return (
    <g>
      <circle className="ga-ac ga-bg" cx="88" cy="98" r="54" />
      <path className="ga-ln" d="M72 124 C70 136 80 142 100 140 C116 139 124 146 128 152" />
      <path className="ga-ln" d="M104 124 C110 134 104 146 90 150 C80 152 74 156 76 160" />
      <path className="ga-ln ga-pa" d="M126 150 C132 145 143 148 143 154 C143 159 132 160 126 156Z" />
      <path className="ga-ln ga-pa" d="M66 160 C66 153 78 151 82 156 C84 161 74 165 66 163Z" />
      <path className="ga-ln ga-pa" d="M74 70 C63 90 63 112 70 125 L108 125 C112 108 108 86 98 70 Z" />
      <path className="ga-ln" d="M68 98 H107 M67 110 H109" />
      <circle className="ga-ln ga-pa" cx="85" cy="31" r="7" />
      <path className="ga-ln ga-pa" d="M70 52 C70 40 82 34 92 38 C102 42 104 56 96 63 C88 70 72 66 70 52Z" />
      <path className="ga-ln" d="M70 48 C77 40 92 40 100 50" />
      <path className="ga-ln" d="M78 55 C80 53 82 53 84 55 M89 54 C91 52 93 52 95 54" />
      <path className="ga-ln" d="M96 80 C110 84 122 81 134 75" />
      <path className="ga-ln ga-pa" d="M132 77 C130 68 140 64 145 70 C148 75 143 81 136 81Z" />
      <rect className="ga-ac ga-ln" x="140" y="54" width="17" height="19" rx="5.5" /><circle className="ga-dot" cx="148.5" cy="63.5" r="2" />
      <path className="ga-ln" d="M162 51 L168 45 M164 60 L172 60 M151 47 L151 39" />
      <path className="ga-ln" strokeDasharray="2 7" d="M166 68 C180 74 192 72 202 66" />
      <rect className="ga-ln ga-pa" x="204" y="16" width="64" height="114" rx="12" />
      <path className="ga-ln" d="M228 25 H244" />
      <rect className="ga-ln" x="212" y="35" width="48" height="40" rx="6" />
      <path className="ga-ln" d="M214 71 L226 57 L234 65 L241 59 L258 71" />
      <path className="ga-ac ga-ln" d="M213 88 c0 -5 7 -6 7 0 c0 -6 7 -5 7 0 c0 5 -7 9 -7 9 c0 0 -7 -4 -7 -9Z" />
      <path className="ga-ln" d="M233 88 H257 M213 104 H256 M213 114 H240" />
      <path className="ga-ln" d="M220 130 L212 150 M252 130 L260 150 M204 150 H268" />
      <path className="ga-ac ga-ln" d="M272 36 c0 -6 9 -7 9 0 c0 -7 9 -6 9 0 c0 6 -9 12 -9 12 c0 0 -9 -6 -9 -12Z" />
      <path className="ga-ln" d="M182 28 c0 -4 6 -5 6 0 c0 -5 6 -4 6 0 c0 4 -6 8 -6 8 c0 0 -6 -4 -6 -8Z" />
      <path className="ga-ln" d="M282 72 V84 M276 78 H288 M176 112 V120 M172 116 H180" />
      <path className="ga-ln" d="M10 166 C60 163 120 168 180 164 C220 162 260 166 292 164" />
    </g>
  );
}

/** A presenter clicking Nabi to the next slide; laptop and coffee on the desk. */
function Productivity() {
  return (
    <g>
      <rect className="ga-ac ga-bg" x="152" y="21" width="132" height="84" rx="9" />
      <rect className="ga-ln ga-pa" x="143" y="12" width="132" height="84" rx="9" />
      <path className="ga-ln" d="M156 27 C170 22 186 31 204 25" />
      <path className="ga-ln" d="M161 81 V67 M175 81 V59 M189 81 V63 M203 81 V49" />
      <path className="ga-ln" d="M155 83 H232" />
      <circle className="ga-ln" cx="251" cy="55" r="15" /><path className="ga-ln" d="M243 55 H259 M253 49 L259 55 L253 61" />
      <path className="ga-ln" d="M209 96 V112 M191 112 H227" />
      <path className="ga-ln" d="M58 58 C52 80 52 104 58 122 C56 138 52 150 46 160" />
      <path className="ga-ln" d="M70 58 C78 80 78 104 72 122 C76 138 80 150 86 160" />
      <path className="ga-ln" d="M58 122 H72" />
      <path className="ga-ln ga-pa" d="M32 161 C32 154 45 152 50 158 C52 164 40 166 32 164Z" />
      <path className="ga-ln ga-pa" d="M84 158 C88 152 101 154 101 160 C101 165 90 166 84 163Z" />
      <path className="ga-ln" d="M60 66 C46 74 42 88 54 95" />
      <path className="ga-ln" d="M72 66 C86 60 96 47 102 34" />
      <path className="ga-ln ga-pa" d="M98 36 C95 27 104 22 109 26 C113 30 109 37 102 38Z" />
      <rect className="ga-ac ga-ln" x="101" y="8" width="17" height="19" rx="5.5" /><circle className="ga-dot" cx="109.5" cy="17.5" r="2" />
      <path className="ga-ln" d="M124 9 L130 3 M126 18 L134 18" />
      <path className="ga-ln" strokeDasharray="2 6" d="M122 26 C130 28 134 30 140 34" />
      <path className="ga-ln ga-pa" d="M48 44 C46 32 58 26 68 30 C78 34 78 48 70 54 C62 60 50 56 48 44Z" />
      <path className="ga-ln" d="M47 40 L51 29 L57 35 L62 25 L68 33 L74 27 L77 40" />
      <circle className="ga-ln" cx="58" cy="44" r="4" /><circle className="ga-ln" cx="69" cy="43" r="4" /><path className="ga-ln" d="M62 44 H65 M60 51 C62 53 66 53 68 51" />
      <path className="ga-ln" d="M180 134 H288 M190 134 L186 166 M278 134 L282 166" />
      <path className="ga-ln ga-pa" d="M206 106 H254 L259 131 H201 Z" />
      <path className="ga-ln" d="M194 134 H266 M221 116 L229 120 L221 124" />
      <path className="ga-ln ga-pa" d="M266 118 h12 v14 h-12 z" /><path className="ga-ln" d="M278 122 c6 0 6 8 0 8 M270 112 c-2 -3 2 -5 0 -8 M275 112 c-2 -3 2 -5 0 -8" />
    </g>
  );
}
