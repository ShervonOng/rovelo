import { useState, type ComponentType } from 'react';
import { motion as m } from 'motion/react';
import { ChevronsDown, ChevronsUp, Hand, MousePointerClick, Pointer } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Radio, Row, RowGroup } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { Text } from '@/components/ui/Text';
import { color, radius, space } from '@/design/tokens';
import { GestureArt } from '../components/GestureArt';
import { AppLogo } from '@/components/brand/AppLogo';
import { useApp } from '@/store/appStore';
import { GESTURE_CATEGORIES, GESTURE_TRIGGERS, withDefaultGestures } from '../catalog';
import type { Device, GestureCategory, GestureTrigger } from '../types';

type Icon = ComponentType<{ size?: number; strokeWidth?: number }>;

const TRIGGER_ICON: Record<GestureTrigger, Icon> = {
  tap: Pointer,
  doubleTap: MousePointerClick,
  pressHold: Hand,
  swipeUp: ChevronsUp,
  swipeDown: ChevronsDown,
};

/**
 * Nabi gestures, three short steps instead of one long matrix:
 *   category (3, as large illustrated tiles) → gesture (5) → recommended function (single choice, ≤ 4).
 */
export function GesturesSheet({ device, open, onClose }: { device: Device; open: boolean; onClose: () => void }) {
  const setGestures = useApp((s) => s.setGestures);
  const [category, setCategory] = useState<GestureCategory | null>(null);
  const [trigger, setTrigger] = useState<GestureTrigger | null>(null);

  const g = withDefaultGestures(device.gestures);
  const cat = GESTURE_CATEGORIES.find((c) => c.key === category);
  const trig = GESTURE_TRIGGERS.find((t) => t.key === trigger);

  const close = () => {
    setCategory(null);
    setTrigger(null);
    onClose();
  };

  // Level 3 — pick one function for this gesture
  if (cat && trig) {
    const current = g[cat.key][trig.key];
    return (
      <Sheet size="tall" open={open} onClose={close} onBack={() => setTrigger(null)} title={trig.label} subtitle={`${cat.label} · choose one`}>
        <RowGroup title="Recommended">
          {cat.options[trig.key].map((opt) => (
            <Row
              key={opt}
              label={opt}
              control={<Radio selected={current === opt} />}
              onClick={() => {
                setGestures(device.id, { ...g, [cat.key]: { ...g[cat.key], [trig.key]: opt } });
                toast(`${trig.label} → ${opt}`);
                setTrigger(null);
              }}
            />
          ))}
        </RowGroup>
      </Sheet>
    );
  }

  // Level 2 — the five gestures in this category
  if (cat) {
    return (
      <Sheet size="tall" open={open} onClose={close} onBack={() => setCategory(null)} title={cat.label} subtitle={cat.detail}>
        <CategoryScene kind={cat.key} />
        <RowGroup>
          {GESTURE_TRIGGERS.map(({ key, label }) => {
            const I = TRIGGER_ICON[key];
            return <Row key={key} icon={<I size={18} />} label={label} detail={g[cat.key][key]} onClick={() => setTrigger(key)} />;
          })}
        </RowGroup>
      </Sheet>
    );
  }

  // Level 1 — categories, each its own large tile
  return (
    <Sheet size="tall" open={open} onClose={close} title="Gestures" subtitle="Do more with a touch of Nabi — no phone, no remote">
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.md }}>
        {GESTURE_CATEGORIES.map((c, i) => (
          <m.div key={c.key} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.08 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>
            <CategoryTile category={c} onClick={() => setCategory(c.key)} />
          </m.div>
        ))}
      </div>
    </Sheet>
  );
}

/**
 * The category's doodle scene, carried over from its tile — no box, just the
 * soft glow behind it and a gradient "floor" the characters stand on.
 */
// added on top of the sheet header's own 24px bottom margin (they collapse, hence the sum)
const SCENE_GAP_TOP = space.lg + 20;
const SCENE_GAP_BOTTOM = 40;

function CategoryScene({ kind }: { kind: GestureCategory }) {
  const W = 300; // art width; height follows the 300 × 170 viewBox
  const H = (W * 170) / 300;
  const glow = GLOW_AT[kind];
  return (
    <m.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      // header → scene 40px, scene → gestures 80px (doubled from 20 / 40)
      style={{ position: 'relative', height: H + space.lg, marginTop: SCENE_GAP_TOP, marginBottom: space.lg + SCENE_GAP_BOTTOM }}
    >
      {/* floor: starts at the scene's ground line and fades out */}
      <span
        aria-hidden
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: H - 8,
          bottom: 0,
          background:
            'radial-gradient(42% 100% at 50% 0%, rgba(235,123,85,0.32) 0%, rgba(235,123,85,0) 100%), radial-gradient(50% 100% at 50% 0%, rgba(255,244,236,0.12) 0%, rgba(255,244,236,0) 100%)',
        }}
      />
      {/* the same glow as on the tile, positioned against the centred scene */}
      <span style={{ position: 'absolute', left: '50%', top: 0, width: W, height: H, transform: 'translateX(-50%)' }}>
        <span
          aria-hidden
          style={{
            position: 'absolute',
            // keep the glow inside the scene so the sheet edge never cuts it
            left: Math.min(Math.max(glow.left * (W / 246) - 20, 0), W - 180),
            top: glow.top,
            width: 180,
            height: 180,
            borderRadius: 90,
            background: 'radial-gradient(circle, rgba(235,123,85,0.6) 0%, rgba(235,123,85,0.25) 38%, rgba(235,123,85,0) 70%)',
          }}
        />
        <span style={{ position: 'absolute', inset: 0 }}>
          <GestureArt kind={kind} width={W} />
        </span>
      </span>
    </m.div>
  );
}

/** Where each tile's soft orange glow sits, behind its scene's focal point. */
const GLOW_AT: Record<GestureCategory, { left: number; top: number }> = {
  entertainment: { left: 150, top: 6 },
  social: { left: 40, top: 20 },
  productivity: { left: 180, top: 0 },
};

/**
 * Gesture category tile (design direction 1a, refined): gradient glass, a soft
 * orange glow behind a doodle scene, and a frosted label strip — divided from
 * the scene by a gradient and a hairline — holding the name and the apps.
 */
function CategoryTile({ category: c, onClick }: { category: (typeof GESTURE_CATEGORIES)[number]; onClick: () => void }) {
  const glow = GLOW_AT[c.key];
  return (
    <m.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      aria-label={`${c.label}: ${c.detail}`}
      style={{
        position: 'relative',
        display: 'block',
        width: '100%',
        height: 200,
        padding: 0,
        overflow: 'hidden',
        borderRadius: radius.lg,
        textAlign: 'left',
        isolation: 'isolate',
        background: 'linear-gradient(160deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.03) 45%, rgba(255,255,255,0.06) 100%), #3A120F',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 0 0 1px rgba(255,255,255,0.10), 0 18px 36px rgba(0,0,0,0.28)',
      }}
    >
      <span
        aria-hidden
        style={{
          position: 'absolute',
          left: glow.left,
          top: glow.top,
          width: 170,
          height: 170,
          borderRadius: 85,
          background: 'radial-gradient(circle, rgba(235,123,85,0.7) 0%, rgba(235,123,85,0.3) 38%, rgba(235,123,85,0) 70%)',
        }}
      />
      <span style={{ position: 'absolute', top: 4, left: '50%', transform: 'translateX(-50%)' }}>
        <GestureArt kind={c.key} width={246} />
      </span>
      <span
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 66,
          boxSizing: 'border-box',
          padding: `0 ${space.md}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: space.xs,
          background: 'linear-gradient(180deg, rgba(255,244,236,0.10) 0%, rgba(255,244,236,0.04) 100%)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16)',
          // backdrop blur escapes the tile's rounded clip in WebKit/Blink, so round it here too
          borderRadius: `0 0 ${radius.lg}px ${radius.lg}px`,
        }}
      >
        <span style={{ minWidth: 0 }}>
          <Text variant="heading">{c.label}</Text>
          <Text variant="caption" color={color.textMuted} style={{ marginTop: 2 }}>
            {c.detail}
          </Text>
        </span>
        <span role="list" aria-label="Works with" style={{ display: 'flex', gap: space.xs, flexShrink: 0 }}>
          {c.apps.map((a) => (
            <span
              key={a.logo}
              role="listitem"
              title={a.name}
              aria-label={a.name}
              style={{ width: 38, height: 38, borderRadius: 19, display: 'grid', placeItems: 'center', background: 'rgba(20,4,4,0.45)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.14)' }}
            >
              <AppLogo app={a.logo} size={a.logo === 'powerpoint' ? 21 : 18} />
            </span>
          ))}
        </span>
      </span>
    </m.button>
  );
}
