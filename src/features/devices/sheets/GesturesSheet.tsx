import { useState, type ComponentType } from 'react';
import { ChevronsDown, ChevronsUp, Clapperboard, Hand, Heart, MousePointerClick, Pointer, Presentation } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Radio, Row, RowGroup } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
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
 *   category (2) → gesture (5) → recommended function (single choice, ≤ 4).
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
      <Sheet open={open} onClose={close} onBack={() => setTrigger(null)} title={trig.label} subtitle={`${cat.label} · choose one`}>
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
      <Sheet open={open} onClose={close} onBack={() => setCategory(null)} title={cat.label} subtitle={cat.detail}>
        <RowGroup>
          {GESTURE_TRIGGERS.map(({ key, label }) => {
            const I = TRIGGER_ICON[key];
            return <Row key={key} icon={<I size={18} />} label={label} detail={g[cat.key][key]} onClick={() => setTrigger(key)} />;
          })}
        </RowGroup>
      </Sheet>
    );
  }

  // Level 1 — categories
  return (
    <Sheet open={open} onClose={close} title="Gestures" subtitle="Do more with a touch of Nabi">
      <RowGroup>
        {GESTURE_CATEGORIES.map((c) => {
          const I = CATEGORY_ICON[c.key];
          return <Row key={c.key} icon={<I size={18} />} label={c.label} detail={c.detail} onClick={() => setCategory(c.key)} />;
        })}
      </RowGroup>
    </Sheet>
  );
}
