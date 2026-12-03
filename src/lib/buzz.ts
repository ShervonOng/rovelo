import { useApp } from '@/store/appStore';

/**
 * Buzz engine. Nabi's buzzer is monotone, so a buzz is only rhythm:
 * `pattern` = alternating on / off durations in ms, starting with "on".
 *
 * In the mockup the buzzer is simulated with one fixed tone (Web Audio), and
 * the phone vibrates in the same rhythm. A native build sends the pattern to
 * Nabi over Bluetooth and uses the platform's haptics.
 */

export const BUZZ_MAX_MS = 3000;
export const BUZZ_MAX_TAPS = 8;
const TONE_HZ = 1800; // one fixed pitch, like a piezo buzzer
const VOLUME = 0.06;

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

const canVibrate = () => useApp.getState().settings.haptics && typeof navigator.vibrate === 'function';
function vibrate(p: number | number[]) {
  try {
    if (canVibrate()) navigator.vibrate(p);
  } catch {
    /* unsupported */
  }
}

/** Starts a held buzz (finger down on the record pad). Returns a stop function. */
export function startBuzz(): () => void {
  const a = audio();
  vibrate(BUZZ_MAX_MS);
  if (!a) return () => vibrate(0);
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = 'square';
  osc.frequency.value = TONE_HZ;
  gain.gain.setValueAtTime(0, a.currentTime);
  gain.gain.linearRampToValueAtTime(VOLUME, a.currentTime + 0.008);
  osc.connect(gain).connect(a.destination);
  osc.start();
  return () => {
    vibrate(0);
    const t = a.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.01);
    osc.stop(t + 0.02);
  };
}

/** Plays a whole pattern; `onTick` gets elapsed ms for a playhead. Returns a cancel function. */
export function playBuzz(pattern: number[], onTick?: (ms: number) => void, onEnd?: () => void): () => void {
  const total = patternLength(pattern);
  const a = audio();
  vibrate(pattern);
  const nodes: OscillatorNode[] = [];
  if (a) {
    let t = a.currentTime + 0.02;
    pattern.forEach((ms, i) => {
      if (i % 2 === 0) {
        const osc = a.createOscillator();
        const gain = a.createGain();
        osc.type = 'square';
        osc.frequency.value = TONE_HZ;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(VOLUME, t + 0.008);
        gain.gain.setValueAtTime(VOLUME, t + ms / 1000 - 0.01);
        gain.gain.linearRampToValueAtTime(0, t + ms / 1000);
        osc.connect(gain).connect(a.destination);
        osc.start(t);
        osc.stop(t + ms / 1000 + 0.02);
        nodes.push(osc);
      }
      t += ms / 1000;
    });
  }
  const start = performance.now();
  let raf = 0;
  const tick = () => {
    const e = performance.now() - start;
    onTick?.(Math.min(e, total));
    if (e < total) raf = requestAnimationFrame(tick);
    else onEnd?.();
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    vibrate(0);
    nodes.forEach((n) => {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    });
  };
}

export const patternLength = (p: number[]) => p.reduce((s, x) => s + x, 0);
export const tapCount = (p: number[]) => Math.ceil(p.length / 2);
