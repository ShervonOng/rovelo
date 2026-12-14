import { useEffect, useRef, type RefObject } from 'react';

/**
 * A thin, iOS-style scroll indicator on the right edge.
 *
 * - Shows only when the content is taller than its container.
 * - Fades in while scrolling and fades out ~0.9s after scrolling stops.
 * - Flashes once when a scrollable page or sheet first appears, so people know there's more below.
 * - Sits over the content (absolutely positioned in the scroller's parent), never shifts the layout.
 *
 * Position updates are written straight to the DOM in a rAF, so scrolling never re-renders React.
 */
export function ScrollIndicator({
  target,
  top = 8,
  bottom = 8,
  right = 3,
  offsetTop = 0,
}: {
  /** The element that scrolls. Its parent must be position: relative / absolute. */
  target: RefObject<HTMLElement | null>;
  /** Track insets, so the bar stays clear of status bar, handles and tab bar. */
  top?: number;
  bottom?: number;
  right?: number;
  /** Where the scroller starts inside the indicator's positioned parent (e.g. below a sheet's handle). */
  offsetTop?: number;
}) {
  const thumb = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = target.current;
    const bar = thumb.current;
    if (!el || !bar) return;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;

    const place = () => {
      frame = 0;
      const { scrollTop, scrollHeight, clientHeight } = el;
      const track = clientHeight - top - bottom;
      const scrollable = scrollHeight - clientHeight > 4 && track > 40;
      bar.style.display = scrollable ? 'block' : 'none';
      if (!scrollable) return false;
      const h = Math.max(36, (track * clientHeight) / scrollHeight);
      const max = scrollHeight - clientHeight;
      const p = Math.min(1, Math.max(0, scrollTop / max));
      bar.style.height = `${h}px`;
      bar.style.transform = `translateY(${offsetTop + top + (track - h) * p}px)`;
      return true;
    };
    const show = (ms = 900) => {
      if (!place()) return;
      bar.style.opacity = '1';
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => (bar.style.opacity = '0'), ms);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => show());
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    // content or size changes (sheets opening, lists growing) → re-measure quietly
    const ro = new ResizeObserver(() => place());
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    // flash once on arrival if there's more to see
    const flash = setTimeout(() => show(1100), 450);

    return () => {
      el.removeEventListener('scroll', onScroll);
      ro.disconnect();
      clearTimeout(hideTimer);
      clearTimeout(flash);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [target, top, bottom, offsetTop]);

  return (
    <span
      ref={thumb}
      aria-hidden
      style={{
        position: 'absolute',
        top: 0,
        right,
        width: 4,
        borderRadius: 2,
        background: 'rgba(255,244,236,0.5)',
        boxShadow: '0 0 0 0.5px rgba(58,14,13,0.35)',
        opacity: 0,
        transition: 'opacity 260ms ease',
        pointerEvents: 'none',
        zIndex: 5,
        display: 'none',
      }}
    />
  );
}
