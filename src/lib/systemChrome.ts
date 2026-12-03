import { useEffect, useRef } from 'react';

/**
 * On a real phone browser, Safari / Chrome paint their own areas (behind the
 * status bar and around the address bar) from the page's background colours
 * and `theme-color`. Keep those in step with the colour of the screen that's
 * in front, so there's no visible seam.
 *
 * Several screens can be mounted at once (one sliding out, one sliding in),
 * and a product screen keeps updating its colour as the distance changes. So
 * every Backdrop registers here, and the most recently mounted one that is
 * still mounted decides the colour — a screen on its way out can never win.
 *
 * Only active in full-screen phone mode — inside the desktop mockup frame the
 * page background is the beige studio backdrop and must not change.
 */

let enabled = false;
let applied = '';
let nextOrder = 0;
const screens = new Map<number, string>(); // mount order → colour

export function enableSystemChromeSync() {
  if (enabled) return;
  enabled = true;
  // ease like the screen's own warmth change, so the bars never lag visibly
  for (const el of [document.documentElement, document.body]) el.style.transition = 'background-color 900ms ease';
  apply();
}

function apply() {
  if (!enabled || !screens.size) return;
  const hex = screens.get(Math.max(...screens.keys()))!;
  if (hex === applied) return;
  applied = hex;
  const root = document.documentElement;
  root.style.backgroundColor = hex;
  document.body.style.backgroundColor = hex;
  // the full-screen app layers read this, so the fixed layer Safari samples carries the same colour
  root.style.setProperty('--rv-edge', hex);
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = hex;
}

/** Called by each screen's Backdrop: reports its colour while mounted; the front-most screen wins. */
export function useSystemChromeColor(hex: string) {
  const order = useRef<number | null>(null);
  if (order.current === null) order.current = nextOrder++;
  useEffect(() => {
    screens.set(order.current!, hex);
    apply();
  }, [hex]);
  useEffect(() => {
    const id = order.current!;
    return () => {
      screens.delete(id);
      apply();
    };
  }, []);
}

/** Mix two #rrggbb colours: t = 0 → a, t = 1 → b. */
export function mixHex(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i]! - v) * t).toString(16).padStart(2, '0')).join('');
}
