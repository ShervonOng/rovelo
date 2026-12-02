import { createContext, useContext, useMemo, type ReactNode } from 'react';

export type OS = 'ios' | 'android';

export interface SafeInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface AppViewport {
  width: number;
  height: number;
  os: OS;
  insets: SafeInsets;
  /** Multiplier applied to the type scale (0.92 – 1.12). */
  typeScale: number;
  /** Horizontal page gutter — grows a little on wider screens. */
  gutter: number;
  /** Device grid columns: 2 on phones, 3 on unfolded / tablet widths. */
  columns: number;
  /** Short screens (e.g. 16:9 iPhone SE) — hero art and spacing compress. */
  compactHeight: boolean;
  /** Unfolded foldables / small tablets — content gets a max width. */
  wide: boolean;
  /** Max content width for readability on wide screens. */
  contentWidth: number;
}

const ViewportContext = createContext<AppViewport | null>(null);

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function computeViewport(width: number, height: number, os: OS, insets: SafeInsets): AppViewport {
  const wide = width >= 600;
  const usableH = height - insets.top - insets.bottom;
  return {
    width,
    height,
    os,
    insets,
    typeScale: clamp(width / 390, 0.92, wide ? 1.12 : 1.08),
    gutter: wide ? 32 : width < 370 ? 18 : 22,
    columns: wide ? 3 : 2,
    compactHeight: usableH < 640,
    wide,
    contentWidth: wide ? Math.min(width - 64, 620) : width,
  };
}

export function ViewportProvider({ value, children }: { value: AppViewport; children: ReactNode }) {
  const memo = useMemo(() => value, [value]);
  return <ViewportContext.Provider value={memo}>{children}</ViewportContext.Provider>;
}

export function useAppViewport(): AppViewport {
  const ctx = useContext(ViewportContext);
  if (!ctx) throw new Error('useAppViewport must be used inside <ViewportProvider>');
  return ctx;
}
