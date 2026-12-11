import { useState, type ComponentType } from 'react';
import { motion as m } from 'motion/react';
import { ChevronsDown, ChevronsUp, Clapperboard, Hand, Heart, MousePointerClick, Pointer, Presentation } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Radio, Row, RowGroup } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { Glass } from '@/components/ui/Glass';
import { Text } from '@/components/ui/Text';
import { color, radius, space } from '@/design/tokens';
import { GestureArt } from '../components/GestureArt';
import { AppLogo } from '@/components/brand/AppLogo';
import { useApp } from '@/store/appStore';
import { GESTURE_CATEGORIES, GESTURE_TRIGGERS, withDefaultGestures } from '../catalog';
import type { Device, GestureCategory, GestureTrigger } from '../types';

type Icon = ComponentType<{ size?: number; strokeWidth?: number }>;

const CATEGORY_ICON: Record<GestureCategory, Icon> = {
  entertainment: Clapperboard,
  social: Heart,
  productivity: Presentation,
};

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
    <Sheet size="tall" open={open} onClose={close} title="Gestures" subtitle="Do more with a touch of Nabi">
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

function CategoryTile({ category: c, onClick }: { category: (typeof GESTURE_CATEGORIES)[number]; onClick: () => void }) {
  const I = CATEGORY_ICON[c.key];
  return (
    <Glass onClick={onClick} ariaLabel={`${c.label}: ${c.detail}`} style={{ padding: space.md, borderRadius: radius.lg, overflow: 'hidden' }}>
      <div style={{ position: 'relative', minHeight: 176, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <span style={{ width: 44, height: 44, borderRadius: radius.sm, display: 'grid', placeItems: 'center', background: 'rgba(255,255,255,0.1)', color: color.text, position: 'relative', zIndex: 1 }}>
          <I size={20} strokeWidth={1.75} />
        </span>
        <div aria-hidden style={{ position: 'absolute', top: 0, right: -4, width: '72%', maxWidth: 230 }}>
          <GestureArt kind={c.key} width={230} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: space.sm, marginTop: space.lg, position: 'relative', zIndex: 1 }}>
          <div style={{ minWidth: 0 }}>
            <Text variant="heading">{c.label}</Text>
            <Text variant="caption" color={color.textMuted} style={{ marginTop: 2 }}>
              {c.detail}
            </Text>
          </div>
          <div role="list" aria-label="Works with" style={{ display: 'flex', gap: space.xs, flexShrink: 0 }}>
            {c.apps.map((a) => (
              <span
                key={a.logo}
                role="listitem"
                title={a.name}
                aria-label={a.name}
                style={{ width: 38, height: 38, borderRadius: 19, display: 'grid', placeItems: 'center', background: 'rgba(20,4,4,0.45)', boxShadow: `inset 0 0 0 1px ${color.hairline}` }}
              >
                <AppLogo app={a.logo} size={a.logo === 'powerpoint' ? 21 : 18} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </Glass>
  );
}
