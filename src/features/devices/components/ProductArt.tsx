import { useId } from 'react';
import type { ProductKind } from '../types';

/**
 * Vector product art — Nabi (pebble charm on a braided loop) and Quicpin
 * (paper-thin disc with a pull tab). Drawn in code so it scales crisply on
 * every screen density and can animate.
 */
export function ProductArt({ kind, size = 72, tabPulled = false }: { kind: ProductKind; size?: number; tabPulled?: boolean }) {
  return kind === 'nabi' ? <NabiArt size={size} /> : <QuicpinArt size={size} tabPulled={tabPulled} />;
}

function NabiArt({ size }: { size: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <radialGradient id={`${id}-body`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#F6A27F" />
          <stop offset="0.55" stopColor="#EB7B55" />
          <stop offset="1" stopColor="#B4543A" />
        </radialGradient>
        <linearGradient id={`${id}-cap`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1D9B5" />
          <stop offset="0.5" stopColor="#C9A273" />
          <stop offset="1" stopColor="#8E6A43" />
        </linearGradient>
      </defs>
      {/* braided loop */}
      <path d="M70 36 C 88 30, 96 52, 86 66 C 80 74, 70 72, 66 62" fill="none" stroke="#7A3A22" strokeWidth="5" strokeLinecap="round" />
      <path d="M70 36 C 88 30, 96 52, 86 66 C 80 74, 70 72, 66 62" fill="none" stroke="#C07A4E" strokeWidth="2" strokeDasharray="3 3" strokeLinecap="round" />
      {/* shadow */}
      <ellipse cx="46" cy="84" rx="30" ry="5" fill="#000" opacity="0.22" />
      {/* pebble */}
      <ellipse cx="44" cy="56" rx="32" ry="25" fill={`url(#${id}-body)`} />
      {/* bronze cap */}
      <path d="M60 34 C 76 38, 80 66, 64 78 C 70 64, 70 46, 60 34 Z" fill={`url(#${id}-cap)`} />
      <ellipse cx="34" cy="44" rx="10" ry="5" fill="#fff" opacity="0.28" transform="rotate(-18 34 44)" />
    </svg>
  );
}

function QuicpinArt({ size, tabPulled }: { size: number; tabPulled: boolean }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <radialGradient id={`${id}-face`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E7DED5" />
        </radialGradient>
      </defs>
      <ellipse cx="46" cy="82" rx="30" ry="4" fill="#000" opacity="0.2" />
      {/* pull tab */}
      <g style={{ transition: 'transform 500ms cubic-bezier(.22,1,.36,1)', transform: tabPulled ? 'translate(14px, 10px) rotate(12deg)' : undefined, transformOrigin: '70px 64px' }}>
        <path d="M66 60 L 84 72 L 80 78 L 62 66 Z" fill="#D98A68" />
        <circle cx="84" cy="76" r="6" fill="#EB7B55" />
        <circle cx="84" cy="76" r="2" fill="#6C2D24" opacity="0.5" />
      </g>
      {/* disc */}
      <circle cx="46" cy="48" r="32" fill="#EB7B55" />
      <circle cx="46" cy="48" r="27" fill={`url(#${id}-face)`} />
      <circle cx="46" cy="48" r="27" fill="none" stroke="#6C2D24" strokeOpacity="0.12" />
      {/* micro graphic: antenna arc */}
      <path d="M36 50 a10 10 0 0 1 20 0" fill="none" stroke="#6C2D24" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
      <path d="M41 50 a5 5 0 0 1 10 0" fill="none" stroke="#6C2D24" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
      <circle cx="46" cy="50" r="1.8" fill="#6C2D24" opacity="0.5" />
    </svg>
  );
}
