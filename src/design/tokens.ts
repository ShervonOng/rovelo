/**
 * Rovelo design tokens — single source of truth.
 *
 * Palette is taken from the Miro board's screen mockups:
 *   burgundy canvas, espresso, terracotta CTA, mint "Connected" pill.
 * Everything else (tints, overlays) is derived from those with opacity so the
 * palette stays small and coherent.
 */

export const palette = {
  burgundy: '#3A0E0D', // primary canvas
  espresso: '#6C2D24', // secondary surface, CTA label
  terracotta: '#EB7B55', // primary action, "close by" warmth
  mint: '#ADF0C7', // connected pill fill
  forest: '#067429', // connected pill label
  mist: '#E7E7E7', // secondary text on dark
  graphite: '#595959', // tertiary text on light
  ink: '#1A1A1A',
  white: '#FFFFFF',
} as const;

export const color = {
  canvas: palette.burgundy,
  canvasWarm: palette.terracotta,
  surface: 'rgba(255,255,255,0.10)',
  surfaceRaised: 'rgba(255,255,255,0.18)',
  surfacePressed: 'rgba(255,255,255,0.26)',
  hairline: 'rgba(255,255,255,0.22)',
  hairlineStrong: 'rgba(255,255,255,0.45)',
  text: palette.white,
  textSecondary: palette.mist,
  textMuted: 'rgba(231,231,231,0.64)',
  accent: palette.terracotta,
  onAccent: palette.espresso,
  success: palette.mint,
  onSuccess: palette.forest,
  warning: '#F4C9A8', // terracotta tint, used for "out of range"
  onWarning: palette.espresso,
  danger: '#FFB4A6',
  sheet: '#2A0908', // a step darker than canvas so sheets read as "above"
  scrim: 'rgba(20,4,4,0.55)',
} as const;

/** 4-pt spacing scale. Use tokens, never raw numbers, in components. */
export const space = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 56,
} as const;

export const radius = {
  sm: 12,
  md: 20, // matches board tiles (rx 20)
  lg: 28,
  pill: 999,
} as const;

export const font = {
  serif: "'Fraunces Variable', 'Iowan Old Style', Georgia, serif",
  sans: "'Plus Jakarta Sans', -apple-system, 'Segoe UI', Roboto, sans-serif",
} as const;

/**
 * Base type scale in px at a 390pt-wide reference phone. Multiplied at runtime
 * by `useAppViewport().typeScale` so text stays proportionate on a 360pt
 * Android and a 440pt Pro Max alike. Body never drops below 15px.
 */
export const type = {
  display: { size: 34, line: 1.08, weight: 400, family: font.serif },
  title: { size: 26, line: 1.15, weight: 400, family: font.serif },
  heading: { size: 20, line: 1.25, weight: 500, family: font.serif },
  body: { size: 16, line: 1.45, weight: 400, family: font.sans },
  label: { size: 15, line: 1.3, weight: 600, family: font.sans },
  caption: { size: 13, line: 1.35, weight: 500, family: font.sans },
  micro: { size: 11, line: 1.2, weight: 600, family: font.sans },
} as const;

export type TypeVariant = keyof typeof type;

/** Fitts's law: nothing tappable smaller than this. */
export const touch = {
  min: 48,
  primary: 56,
} as const;

export const motion = {
  quick: 0.18,
  base: 0.32,
  slow: 0.6,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  spring: { type: 'spring', stiffness: 380, damping: 34 } as const,
} as const;
