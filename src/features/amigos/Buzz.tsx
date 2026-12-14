import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Square, Trash2 } from 'lucide-react';
import { Text } from '@/components/ui/Text';
import { color, font, radius, space } from '@/design/tokens';
import { BUZZ_MAX_MS, BUZZ_MAX_TAPS, playBuzz, startBuzz } from '@/lib/buzz';

type Seg = { s: number; e: number };

const toSegments = (p?: number[]): Seg[] => {
  const out: Seg[] = [];
  let t = 0;
  (p ?? []).forEach((ms, i) => {
    if (i % 2 === 0) out.push({ s: t, e: t + ms });
    t += ms;
  });
  return out;
};
const toPattern = (segs: Seg[]): number[] =>
  segs.flatMap((g, i) => {
    const on = Math.max(40, Math.round((g.e - g.s) / 10) * 10);
    const next = segs[i + 1];
    return next ? [on, Math.max(30, Math.round((next.s - g.e) / 10) * 10)] : [on];
  });

/** Compact read-only picture of a buzz (for list rows). */
export function BuzzGlyph({ pattern, width = 64 }: { pattern?: number[]; width?: number }) {
  if (!pattern?.length) {
    return (
      <Text variant="caption" as="span" color={color.textMuted}>
        None
      </Text>
    );
  }
  return (
    <span aria-label="Buzz rhythm" role="img" style={{ position: 'relative', display: 'inline-block', width, height: 10 }}>
      <span style={{ position: 'absolute', left: 0, right: 0, top: 4.5, height: 1, background: color.hairline }} />
      {toSegments(pattern).map((g, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            top: 1,
            height: 8,
            left: `${(g.s / BUZZ_MAX_MS) * 100}%`,
            width: `max(3px, ${((g.e - g.s) / BUZZ_MAX_MS) * 100}%)`,
            borderRadius: 4,
            background: color.accent,
          }}
        />
      ))}
    </span>
  );
}

/**
 * Record a unique buzz: tap (or press and hold) the pad — the phone buzzes
 * while your finger is down. Up to 3 s and 8 taps; recording ends on its own
 * 1.5 s after the last tap. Then play it back, redo, or delete it.
 */
export function BuzzRecorder({ value, onChange }: { value?: number[]; onChange: (p: number[] | undefined) => void }) {
  const [segs, setSegs] = useState<Seg[]>(() => toSegments(value));
  const [recording, setRecording] = useState(false);
  const [now, setNow] = useState(0);
  const [pressing, setPressing] = useState(false);
  const [playhead, setPlayhead] = useState<number | null>(null);

  const t0 = useRef(0);
  const downAt = useRef(0);
  const stopTone = useRef<(() => void) | null>(null);
  const idle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hardStop = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const raf = useRef(0);
  const cancelPlay = useRef<(() => void) | null>(null);
  const segsRef = useRef(segs);
  segsRef.current = segs;

  const hasBuzz = segs.length > 0 && !recording;

  const finish = (final: Seg[]) => {
    clearTimeout(idle.current);
    clearTimeout(hardStop.current);
    cancelAnimationFrame(raf.current);
    stopTone.current?.();
    stopTone.current = null;
    setPressing(false);
    setRecording(false);
    setSegs(final);
    onChange(final.length ? toPattern(final) : undefined);
  };

  useEffect(
    () => () => {
      clearTimeout(idle.current);
      clearTimeout(hardStop.current);
      cancelAnimationFrame(raf.current);
      stopTone.current?.();
      cancelPlay.current?.();
    },
    [],
  );

  const down = () => {
    if (hasBuzz || playhead !== null) return;
    const t = performance.now();
    if (!recording) {
      t0.current = t;
      setSegs([]);
      setRecording(true);
      hardStop.current = setTimeout(() => {
        const open = stopTone.current ? [...segsRef.current, { s: downAt.current, e: BUZZ_MAX_MS }] : segsRef.current;
        finish(open);
      }, BUZZ_MAX_MS);
      const loop = () => {
        setNow(Math.min(BUZZ_MAX_MS, performance.now() - t0.current));
        raf.current = requestAnimationFrame(loop);
      };
      raf.current = requestAnimationFrame(loop);
    }
    clearTimeout(idle.current);
    downAt.current = t - t0.current;
    setPressing(true);
    stopTone.current = startBuzz();
  };

  const up = () => {
    if (!stopTone.current) return;
    stopTone.current();
    stopTone.current = null;
    setPressing(false);
    const seg = { s: downAt.current, e: Math.min(BUZZ_MAX_MS, performance.now() - t0.current) };
    const next = [...segsRef.current, seg];
    setSegs(next);
    if (next.length >= BUZZ_MAX_TAPS) return finish(next);
    idle.current = setTimeout(() => finish(next), 1500);
  };

  const play = () => {
    if (playhead !== null) {
      cancelPlay.current?.();
      setPlayhead(null);
      return;
    }
    cancelPlay.current = playBuzz(toPattern(segs), setPlayhead, () => setPlayhead(null));
  };

  const live: Seg[] = recording && pressing ? [...segs, { s: downAt.current, e: now }] : segs;
  const left = Math.max(0, (BUZZ_MAX_MS - now) / 1000);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
      {/* Record pad */}
      <button
        type="button"
        aria-label={hasBuzz ? 'Buzz recorded' : 'Tap or hold to record your buzz'}
        aria-disabled={hasBuzz}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          down();
        }}
        onPointerUp={up}
        onPointerCancel={up}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          height: 116,
          borderRadius: radius.md,
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          background: pressing ? color.accent : recording ? 'rgba(235,123,85,0.22)' : color.surface,
          boxShadow: `inset 0 0 0 1.5px ${recording ? color.accent : color.hairline}`,
          color: pressing ? color.onAccent : color.text,
          transform: pressing ? 'scale(0.98)' : undefined,
          transition: 'background 90ms ease, transform 90ms ease',
          cursor: hasBuzz ? 'default' : 'pointer',
          opacity: hasBuzz ? 0.6 : 1,
        }}
      >
        <span style={{ fontFamily: font.serif, fontStyle: 'italic', fontSize: 22 }}>
          {recording ? (pressing ? 'Buzzing…' : 'Keep tapping') : hasBuzz ? 'Buzz recorded' : 'Tap or hold here'}
        </span>
        <span style={{ fontFamily: font.sans, fontSize: 13, opacity: 0.75 }}>
          {recording
            ? `${left.toFixed(1)} s left · ${segs.length + (pressing ? 1 : 0)}/${BUZZ_MAX_TAPS} taps`
            : hasBuzz
              ? 'Play it back, redo or delete below'
              : 'Your phone buzzes while you press · up to 3 s'}
        </span>
      </button>

      {/* Timeline */}
      <div aria-hidden style={{ position: 'relative', height: 18 }}>
        {/* track only while recording or once there's a buzz — an empty bare line just looked like a stray divider */}
        {recording || live.length ? (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 8, height: 2, borderRadius: 1, background: color.hairline }} />
        ) : null}
        {live.map((g, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: 3,
              height: 12,
              left: `${(g.s / BUZZ_MAX_MS) * 100}%`,
              width: `max(4px, ${((g.e - g.s) / BUZZ_MAX_MS) * 100}%)`,
              borderRadius: 6,
              background: color.accent,
            }}
          />
        ))}
        {recording || playhead !== null ? (
          <div style={{ position: 'absolute', top: 0, bottom: 0, width: 2, borderRadius: 1, background: '#FFF8F2', left: `${((playhead ?? now) / BUZZ_MAX_MS) * 100}%` }} />
        ) : null}
      </div>

      {/* Controls */}
      {hasBuzz ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: space.xs }}>
          <BuzzControl label={playhead !== null ? 'Stop' : 'Play'} onClick={play} icon={playhead !== null ? <Square size={16} /> : <Play size={16} />} />
          <BuzzControl
            label="Redo"
            icon={<RotateCcw size={16} />}
            onClick={() => {
              cancelPlay.current?.();
              setPlayhead(null);
              setSegs([]);
            }}
          />
          <BuzzControl
            label="Delete"
            danger
            icon={<Trash2 size={16} />}
            onClick={() => {
              cancelPlay.current?.();
              setPlayhead(null);
              finish([]);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

function BuzzControl({ label, icon, onClick, danger }: { label: string; icon: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        height: 44,
        borderRadius: radius.pill,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        background: color.surfaceRaised,
        boxShadow: `inset 0 0 0 1px ${color.hairline}`,
        color: danger ? color.danger : color.text,
        fontFamily: font.sans,
        fontWeight: 600,
        fontSize: 14,
      }}
    >
      {icon}
      {label}
    </button>
  );
}
