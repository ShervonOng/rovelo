import { useApp } from '@/store/appStore';

/**
 * Buzz engine. Nabi's buzzer is monotone, so a buzz is only rhythm:
 * `pattern` = alternating on / off durations in ms, starting with "on".
 *
 * In the mockup the buzzer is simulated with a soft, steady hum (Web Audio), and
 * the phone vibrates in the same rhythm. A native build sends the pattern to
 * Nabi over Bluetooth and uses the platform's haptics.
 */

export const BUZZ_MAX_MS = 3000;
export const BUZZ_MAX_TAPS = 8;
// Demo stand-in for vibration: a soft, low hum with a slight motor-like rumble.
// (Was a 1800 Hz square wave — accurate to a piezo buzzer, but harsh to listen to.)
// 330 Hz (E4) + soft overtones: low enough to be gentle, high enough for small phone/laptop
// speakers, which drop most sound below ~300 Hz (a 196 Hz hum came out near-silent on them).
const TONE_HZ = 330;
const OVERTONES: [number, number][] = [
  [2, 0.45], // octave — carries on tiny speakers
  [3, 0.2], // a little brightness, still far from a beep
];
const VOLUME = 0.11;
const ATTACK = 0.025;
const RELEASE = 0.05;

/** One hum: a steady sine tone with soft overtones and gentle fade in / out. */
function hum(a: AudioContext, t0: number, t1?: number) {
  const out = a.createGain();
  out.gain.setValueAtTime(0, t0);
  out.gain.linearRampToValueAtTime(VOLUME, t0 + ATTACK);
  if (t1 !== undefined) {
    const end = Math.max(t0 + ATTACK, t1 - RELEASE);
    out.gain.setValueAtTime(VOLUME, end);
    out.gain.linearRampToValueAtTime(0, t1);
  }
  // steady tone, no wobble (an amplitude rumble read like a ringing phone)
  const mix = a.createGain();
  mix.gain.value = 0.75;

  const base = a.createOscillator();
  base.type = 'sine';
  base.frequency.value = TONE_HZ;
  base.connect(mix);
  const overtones = OVERTONES.map(([mult, level]) => {
    const o = a.createOscillator();
    o.type = 'sine';
    o.frequency.value = TONE_HZ * mult;
    const g = a.createGain();
    g.gain.value = level;
    o.connect(g).connect(mix);
    return o;
  });
  mix.connect(out).connect(a.destination);
  const oscs = [base, ...overtones];
  oscs.forEach((o) => o.start(t0));
  if (t1 !== undefined) oscs.forEach((o) => o.stop(t1 + 0.02));
  return { out, oscs };
}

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
  const { out, oscs } = hum(a, a.currentTime);
  return () => {
    vibrate(0);
    const t = a.currentTime;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(out.gain.value, t);
    out.gain.linearRampToValueAtTime(0, t + RELEASE);
    oscs.forEach((o) => o.stop(t + RELEASE + 0.02));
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
        nodes.push(...hum(a, t, t + ms / 1000).oscs);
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
