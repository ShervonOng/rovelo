import { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion as m } from 'motion/react';
import { color } from '@/design/tokens';

/**
 * Product linework from the industrial-design files
 * (Quicpin_Linework_Quicpin_BG_White.svg, Quicpin_Linework_Nabi_BG_white.svg).
 * Strokes are non-scaling so the line weight stays crisp at any size; the part
 * that moves in each animation is drawn in terracotta.
 */

const LINE = 'rgba(255,248,242,0.94)';
const FINE = 'rgba(255,248,242,0.6)';
const ACCENT = color.accent;

const stroke = (c: string, w: number) =>
  ({ fill: 'none', stroke: c, strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' }) as const;

/* ───────────────────────── Quicpin ───────────────────────── */

const QP = {
  upperPanel: 'M138.54,382.51L50.95,92.83c-3-16,8.05-33.83,19.05-42.83,10-7,22-9,33-9h517c33,0,60,23,72,54l59,195',
  housing:
    'M138.54,382.51c0-16,19.46-36.51,34.46-55.51l14-18c11-13,25-19,42-19h522c26,0,44,17,52,41l58,194c5,14,3,25-2,38l-21,50c-9,18-24,29-43,29H268c-27,0-53-20-65-47l-64.46-212.49Z',
  pullTab: 'M480,650c37,1,73,29,84,61l89,298c11,36-12,60-48,60-38,0-77-26-89-60l-90-298c-11-35,16-62,54-61Z',
  backing: ['M70,50h-32l179,592h51', 'M656,50h15l4,13', 'M838,613l10,29h-53'],
  slot: 'M396,632h137',
  wordmark: [
    'M367,445l20,22h-18l-18-19c-25,5-53-6-70-24-16-17-20-40-9-56,11-18,34-20,52-16,26,5,46,24,56,42,13,22,7,40-13,51ZM346,443l-20-23h18l17,19c15-10,10-34-3-53-13-18-32-30-49-30-19,0-26,13-20,34,6,26,27,51,57,53Z',
    'M390,375h16l14,47c4,14,14,19,22,17,13-2,11-13,8-22l-13-42h15l22,73h-15l-3-11c-3,11-16,16-29,12-14-3-21-13-25-27l-12-47Z',
    'M467,375h17l22,73h-17l-22-73Z',
    'M462,346c5-2,13,1,17,7,4,7-2,11-8,10-6,0-12-5-12-10,0-3,1-5,3-7Z',
    'M588,400h-16c-8-14-20-20-31-20-14,0-18,9-15,23,3,18,18,38,34,41,13,3,20-6,20-21h15c0,16-13,27-32,27-21,0-40-11-49-27-12-20-6-37,8-45,8-4,16-4,23-3,19,1,33,11,43,25Z',
    'M595,375h16l7,20c2-13,12-20,24-20,22-1,39,13,47,31,11,22,3,38-13,42-15,5-33-2-45-19l12,54h-17l-31-108ZM632,408c-5-16,0-28,12-28,15,0,26,15,32,31,6,16,2,30-9,33-13,3-28-11-35-36Z',
    'M692,375h17l22,73h-17l-22-73Z',
    'M687,346c5-2,13,1,17,7,4,7-2,11-8,10-6,0-12-5-12-10,0-3,1-5,3-7Z',
    'M727,375h16l4,13c4-10,11-14,20-14,20,0,28,13,33,30l12,44h-17l-13-43c-4-14-11-19-20-19-11,0-13,10-9,23l13,39h-17l-22-73Z',
  ],
};

/**
 * Unactivated → activated loop (5 s). At rest half the pull tab is inside the
 * tracker — only the part that sticks out is drawn. The tab is drawn out along
 * its own axis, fades away, stays gone for 1.2 s while the tracker shows its
 * wake signal, then fades back in already in place (it is never seen sliding
 * back in).
 */
const QP_LOOP = { duration: 5, repeat: Infinity };
//                rest  pull  out   gone  hold  jump   in    rest
const QP_TIMES = [0, 0.14, 0.4, 0.52, 0.76, 0.761, 0.86, 1];
const QP_EASE = ['linear', 'easeInOut', 'easeIn', 'linear', 'linear', 'easeOut', 'linear'] as const;
// Tab axis runs (480,650) → (605,1069): unit ≈ (0.29, 0.96). Half-inserted = ~200 units back along it.
const TAB_X = [-58, -58, 6, 24, 24, -58, -58, -58];
const TAB_Y = [-192, -192, 20, 80, 80, -192, -192, -192];
const TAB_O = [1, 1, 1, 0, 0, 0, 1, 1];
const WAKE_O = [0, 0, 0.2, 1, 1, 0, 0, 0];
/** Tracker's lower edge at the slot; the tab is hidden above it. */
const SLOT_Y = 640;
/**
 * Frame centred on the tracker body + tab (x ≈ 493) rather than the drawing's
 * outer edges. Vertically it hugs the art: top of the backing (y ≈ 41) to the
 * bottom of the fully pulled-out tab (y ≈ 1089), so spacing set around the
 * frame matches what you see. The last bit of the fade-out drift overflows.
 */
const QP_VIEWBOX = { x: 40, y: 36, w: 906, h: 1060 };

export function QuicpinPullTab({ size }: { size: number }) {
  const uid = useId().replace(/:/g, '');
  const t = { ...QP_LOOP, times: QP_TIMES, ease: [...QP_EASE] };
  const { x, y, w, h } = QP_VIEWBOX;
  return (
    <svg width={size} height={(size * h) / w} viewBox={`${x} ${y} ${w} ${h}`} style={{ overflow: 'visible' }} aria-hidden>
      <defs>
        <clipPath id={`${uid}-out`}>
          <rect x="-200" y={SLOT_Y} width="1400" height="1000" />
        </clipPath>
      </defs>

      {/* wake-up signal once the tab is out */}
      {[0, 1].map((i) => (
        <m.path
          key={i}
          d={i ? 'M790 230 a90 90 0 0 1 90 90' : 'M790 170 a150 150 0 0 1 150 150'}
          {...stroke(ACCENT, 2)}
          initial={{ opacity: 0 }}
          animate={{ opacity: WAKE_O }}
          transition={{ ...t, delay: i * 0.08 }}
        />
      ))}

      {/* backing + tracker body stay put */}
      <path d={QP.upperPanel} {...stroke(LINE, 2)} />
      <path d={QP.housing} {...stroke(LINE, 2)} fill="rgba(255,255,255,0.05)" />
      {QP.backing.map((d) => (
        <path key={d} d={d} {...stroke(FINE, 1.2)} />
      ))}
      <path d={QP.slot} {...stroke(FINE, 1.2)} />
      {QP.wordmark.map((d) => (
        <path key={d} d={d} {...stroke(LINE, 1)} />
      ))}

      {/* pull tab — only the part outside the tracker is visible */}
      <g clipPath={`url(#${uid}-out)`}>
        <m.g initial={{ x: TAB_X[0], y: TAB_Y[0], opacity: 1 }} animate={{ x: TAB_X, y: TAB_Y, opacity: TAB_O }} transition={t}>
          <path d={QP.pullTab} {...stroke(ACCENT, 2)} fill="rgba(235,123,85,0.18)" />
        </m.g>
      </g>
    </svg>
  );
}

/* ───────────────────────── Nabi ───────────────────────── */

const NB = {
  silhouette:
    'M299.51,313.11h165c45,0,70,5.2,94,21.6,23,15.8,36.5,40.2,48,75.9l81,238c8,24,14,48,14,68,0,36-14,62-36,75-24,15-54,21-88,21.5h-166c-57,0-93-19.5-116-55.5-12-18-20.6-35.1-28-57l-65.5-192c-12.5-37-20.1-62-20.1-86s4.8-46.4,18.7-70.6c15-26.1,51.6-38.9,98.9-38.9Z',
  face: 'M319.51,313.61c-30,.5-51.5,11-57.4,33.4-6.1,23.3.1,47.8,12.5,83.6l76.1,225.5c12.4,37.2,25.8,63.3,46.8,81.5,16,14,37,19,63,19h176c25,0,45-3,55.2-13.8,4.8-5,7.9-12.5,9.8-21.2',
  seam: [
    'M203.11,347.81c-13.2,34.3-2.4,72.5,9.8,108.2l78,216.9c16.4,46.7,36.9,87.5,64.4,111.5,19.2,16.6,44.6,22,74.2,22h48.6',
    'M567.81,806.41h25.8c3.1,0,7.01,0,15.24-.18,12.14-.4,26.16-2.22,38.66-5.72',
  ],
  recess:
    'M472.51,812.61c4.2-5.1,11.2-11.9,18.3-16.5,5.6-3.5,11.4-5.7,17.1-5.7h60.8c5.6,0,8.6,3.3,5.1,9.4-4.4,7.6-14.6,12.4-27.8,13.3',
  indicatorOuter:
    'M421.01,361.41c5.1-1.9,12.1,3.4,14.9,11.1l16.6,49.2c2.7,7.9-.5,14.3-6.3,14.7-6.2.3-12.1-5.7-14.6-13.6l-17-49.2c-2.3-6.8.4-12.5,6.4-12.2Z',
  indicatorInner:
    'M426.01,367.31c2.1-.9,5,1.7,6.5,6l16.6,48.3c.8,3-.3,5.1-2.3,4.9-2.1-.3-4-2.6-5-5.5l-16.5-47.8c-1-2.9-.9-5,.7-5.9Z',
};

/**
 * Loop (10.7 s): finger appears → after 0.5 s it presses → Nabi dips slightly → the ring fills over
 * exactly 5 s → release → the status LED slowly blinks 3 times (pairing
 * mode) → ring fades → reset.
 */
const BLINKS = 3;
const BLINK_PERIOD = 1.4; // slow: 1.4 s per blink
const BLINK_FADE = 0.45; // soft fade in / out rather than a hard switch
const PRESS_START_S = 0.5; // finger hovers before pressing, so the press is visible
const HOLD_START_S = PRESS_START_S + 0.4; // fully pressed — the 5 s hold starts here
const BLINK_START = HOLD_START_S + 5;
const BLINK_END_S = BLINK_START + BLINKS * BLINK_PERIOD; // 9.6 s
const NB_DURATION = BLINK_END_S + 0.6;
const sec = (t: number) => t / NB_DURATION;
const NB_LOOP = { duration: NB_DURATION, repeat: Infinity, ease: 'linear' as const };
/**
 * One easing per segment. A single ease string on a keyframed loop is applied
 * to the whole loop's timeline (hardware-accelerated path), which shifts every
 * keyframe — e.g. the fingertip used to vanish ~1.8 s before the ring completed.
 */
const perSegment = <E extends string>(ease: E, keyframes: number) => Array<E>(keyframes - 1).fill(ease);
const PRESS_START = sec(PRESS_START_S);
const PRESS = sec(HOLD_START_S);
const DONE = sec(BLINK_START); // ring complete after exactly 5 s of holding
const RELEASE = sec(BLINK_START + 0.3);
const BLINK_END = sec(BLINK_END_S);
const FADE = sec(BLINK_END_S + 0.4);
//                 start  press starts  pressed  full   release  blinks done  ring gone  end
const NB_TIMES = [0, PRESS_START, PRESS, DONE, RELEASE, BLINK_END, FADE, 1];

/** LED keyframes: off until the ring completes, then slow, soft blinks. */
const LED = (() => {
  const times = [0, DONE];
  const values = [0, 0];
  const hold = BLINK_PERIOD / 2 - BLINK_FADE;
  for (let i = 0; i < BLINKS; i++) {
    const t = BLINK_START + i * BLINK_PERIOD;
    times.push(sec(t + BLINK_FADE), sec(t + BLINK_FADE + hold), sec(t + 2 * BLINK_FADE + hold), sec(t + BLINK_PERIOD));
    values.push(1, 1, 0, 0);
  }
  times.push(1);
  values.push(0);
  return { times, values };
})();

/** Seconds left in the 5 s hold, synced to the animation loop (null outside the hold). */
/**
 * Seconds left in the 5 s hold (5 → 1), or `null` once the ring is complete
 * and Nabi is pairing. Synced to the animation loop.
 */
function useHoldCountdown(paused: boolean): number | null {
  const [left, setLeft] = useState<number | null>(5);
  useEffect(() => {
    if (paused) return;
    const t0 = performance.now();
    const id = setInterval(() => {
      const e = ((performance.now() - t0) / 1000) % NB_DURATION;
      setLeft(e < BLINK_START ? Math.min(5, Math.ceil(BLINK_START - e)) : null);
    }, 50);
    return () => clearInterval(id);
  }, [paused]);
  return left;
}

/** Waits for the screen's slide-in (0.42 s) so the loop's opening 0.5 s pause is actually seen. */
const START_AFTER_MS = 450;

export function NabiPressHold({ size }: { size: number }) {
  const ringR = 48.6; // ring outer edge sits on the box edge, so layout spacing is exact
  const ledT = { ...NB_LOOP, times: LED.times, ease: perSegment('easeInOut', LED.times.length) };
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setPaused(false), START_AFTER_MS);
    return () => clearTimeout(t);
  }, []);
  const run = <T,>(v: T): T | undefined => (paused ? undefined : v);
  const left = useHoldCountdown(paused);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }} aria-hidden>
    <div style={{ position: 'relative', width: size, height: size }}>
      {/* 5-second hold ring */}
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
        <circle cx="50" cy="50" r={ringR} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" strokeDasharray="1 3" />
        <m.circle
          cx="50"
          cy="50"
          r={ringR}
          fill="none"
          stroke={ACCENT}
          strokeWidth="2.4"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={run({ pathLength: [0, 0, 0, 1, 1, 1, 1, 0], opacity: [0, 0, 1, 1, 1, 1, 0, 0] })}
          transition={{ ...NB_LOOP, times: NB_TIMES }}
        />
      </svg>

      {/* Nabi sits well inside the ring */}
      <div style={{ position: 'absolute', inset: '22%' }}>
        <m.svg
          viewBox="150 285 610 590"
          width="100%"
          height="100%"
          style={{ overflow: 'visible', transformOrigin: '50% 50%' }}
          initial={{ scale: 1 }}
          animate={run({ scale: [1, 1, 0.93, 0.93, 1, 1, 1, 1] })}
          transition={{ ...NB_LOOP, times: NB_TIMES, ease: perSegment('easeInOut', NB_TIMES.length) }}
        >
          <path d={NB.silhouette} {...stroke(LINE, 2)} fill="rgba(255,255,255,0.05)" />
          <path d={NB.face} {...stroke(FINE, 1.2)} />
          {NB.seam.map((d) => (
            <path key={d} d={d} {...stroke(FINE, 1.2)} />
          ))}
          <path d={NB.recess} {...stroke(FINE, 1.2)} />
          {/* status LED — blinks once pairing mode starts */}
          <path d={NB.indicatorOuter} {...stroke(LINE, 1.2)} />
          <m.path d={NB.indicatorOuter} fill={ACCENT} stroke="none" initial={{ opacity: 0 }} animate={run({ opacity: LED.values })} transition={ledT} />
          <path d={NB.indicatorInner} {...stroke(LINE, 1)} />
          <m.ellipse cx="437" cy="398" rx="70" ry="90" fill="url(#nabi-glow)" initial={{ opacity: 0 }} animate={run({ opacity: LED.values })} transition={ledT} />
          <defs>
            <radialGradient id="nabi-glow">
              <stop offset="0" stopColor={ACCENT} stopOpacity="0.6" />
              <stop offset="1" stopColor={ACCENT} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* fingertip on the face */}
          <m.circle
            cx="455"
            cy="560"
            r="46"
            fill="rgba(255,255,255,0.22)"
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            initial={{ opacity: 0, scale: 1.45 }}
            animate={run({ opacity: [0, 1, 1, 1, 0, 0, 0, 0], scale: [1.45, 1.3, 1, 1, 1.2, 1.2, 1.3, 1.3] })}
            style={{ transformOrigin: '455px 560px' }}
            transition={{ ...NB_LOOP, times: NB_TIMES, ease: perSegment('easeOut', NB_TIMES.length) }}
          />
        </m.svg>
      </div>
    </div>
      {/* "hold 5s" → 1s, then "Looking for Nabi's signal" on the same line */}
      <div
        style={{
          position: 'relative',
          height: Math.round(size * 0.12),
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          fontFamily: "'Fraunces Variable', Georgia, serif",
          fontStyle: 'italic',
          color: '#FFF8F2',
        }}
      >
        <AnimatePresence initial={false} mode="wait">
          {/* keyed by phase only, so the number swaps in place and never re-shows "5" while fading out;
              mode="wait" fades the old line out before the new one fades in (no overlapping text) */}
          <m.div
            key={left === null ? 'signal' : 'hold'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 4 }}
          >
            {left === null ? (
              // plain sans, upright, regular weight — a status line, so it reads easily at a small size
              <span
                style={{
                  fontFamily: "'Plus Jakarta Sans', -apple-system, 'Segoe UI', Roboto, sans-serif",
                  fontStyle: 'normal',
                  fontWeight: 500,
                  fontSize: Math.max(14, Math.round(size * 0.062)),
                  letterSpacing: '0.01em',
                  color: 'rgba(255,248,242,0.88)',
                  whiteSpace: 'nowrap',
                }}
              >
                Looking for Nabi’s signal
              </span>
            ) : (
              <>
                <span style={{ fontSize: Math.round(size * 0.06), opacity: 0.7 }}>hold</span>
                <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2 }}>
                  <span style={{ fontSize: Math.round(size * 0.11), lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{left}</span>
                  <span style={{ fontSize: Math.round(size * 0.06), opacity: 0.7 }}>s</span>
                </span>
              </>
            )}
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
