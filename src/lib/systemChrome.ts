/**
 * On a real phone browser, Safari / Chrome paint their own areas (behind the
 * status bar and around the address bar) using the page's background and
 * `theme-color`. Keep those in step with the colour at the edges of the
 * current screen, so there's no visible seam.
 *
 * Only active in full-screen phone mode — inside the desktop mockup frame the
 * page background is the beige studio backdrop and must not change.
 */

let enabled = false;
let last = '';

export function enableSystemChromeSync() {
  if (enabled) return;
  enabled = true;
  // ease like the screen's own warmth change, so the bands never lag visibly
  for (const el of [document.documentElement, document.body]) el.style.transition = 'background-color 900ms ease';
}

export function setSystemChromeColor(hex: string) {
  if (!enabled || hex === last) return;
  last = hex;
  document.documentElement.style.backgroundColor = hex;
  // the full-screen app layers read this, so the fixed layer Safari samples carries the same colour
  document.documentElement.style.setProperty('--rv-edge', hex);
  document.body.style.backgroundColor = hex;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = hex;
}

/** Mix two #rrggbb colours: t = 0 → a, t = 1 → b. */
export function mixHex(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i]! - v) * t).toString(16).padStart(2, '0')).join('');
}
