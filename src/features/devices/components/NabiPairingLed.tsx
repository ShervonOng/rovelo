import { motion as m } from 'motion/react';
import { ProductArt } from './ProductArt';

/**
 * Static Nabi render whose status LED slowly pulses — the "pairing mode"
 * light, matching the setup animation (1.4 s per blink, soft fades).
 *
 * LED position is measured on src/assets/products/nabi.webp (489 × 520):
 * slot x 48.1–51.9 %, y 14.6–29.8 % of the image; the lit (blue) part is the
 * upper ~60 % of the slot. If the render changes, re-measure these.
 */
const IMG_W = 489;
const IMG_H = 520;
const LED = { x0: 0.4806, x1: 0.5194, y0: 0.1462, y1: 0.2981, litY1: 0.245 };
const LED_BLUE = '#3BA4FF';
// one ease per segment (a single string would bend the whole loop's timeline)
const PULSE = { duration: 1.4, repeat: Infinity, ease: Array<'easeInOut'>(4).fill('easeInOut'), times: [0, 0.32, 0.5, 0.82, 1] };
const ON = [0, 1, 1, 0, 0];
const OFF = ON.map((v) => 1 - v);

export function NabiPairingLed({ size }: { size: number }) {
  // ProductArt fits the image inside a size × size box (contain): Nabi is taller than wide.
  const h = size;
  const w = (size * IMG_W) / IMG_H;
  const left = (size - w) / 2;
  const x = left + LED.x0 * w;
  const ledW = (LED.x1 - LED.x0) * w;
  const y = LED.y0 * h;
  const ledH = (LED.y1 - LED.y0) * h;
  const litH = (LED.litY1 - LED.y0) * h;

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <ProductArt kind="nabi" size={size} />
      {/* LED "off": cover the lit part with the slot's dark tone */}
      <m.div
        aria-hidden
        animate={{ opacity: OFF }}
        transition={PULSE}
        style={{ position: 'absolute', left: x, top: y, width: ledW, height: ledH, borderRadius: ledW, background: '#1d2126' }}
      />
      {/* LED "on": bright core + soft bloom */}
      <m.div
        aria-hidden
        animate={{ opacity: ON }}
        transition={PULSE}
        style={{ position: 'absolute', left: x, top: y, width: ledW, height: ledH, pointerEvents: 'none' }}
      >
        <div style={{ position: 'absolute', inset: 0, height: litH, borderRadius: ledW, background: LED_BLUE }} />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: litH / 2,
            width: ledW * 7,
            height: litH * 2.2,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            background: `radial-gradient(closest-side, rgba(59,164,255,0.55), rgba(59,164,255,0))`,
          }}
        />
      </m.div>
    </div>
  );
}
