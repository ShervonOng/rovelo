import { useState } from 'react';
import { Hand, MousePointerClick, Pointer } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { Radio, Row, RowGroup } from '@/components/ui/Form';
import { color, space } from '@/design/tokens';
import { useApp } from '@/store/appStore';
import { GESTURE_CHOICES } from '../catalog';
import type { Device, GestureMap, GestureTrigger } from '../types';

const TRIGGERS: { key: GestureTrigger; label: string; Icon: typeof Hand }[] = [
  { key: 'singleTap', label: 'Tap', Icon: Pointer },
  { key: 'doubleTap', label: 'Double tap', Icon: MousePointerClick },
  { key: 'longPress', label: 'Press & hold', Icon: Hand },
];

/** Map Nabi's 3 gestures. Pick a trigger, then one of 4 actions (two short lists, never a matrix). */
export function GesturesSheet({ device, open, onClose }: { device: Device; open: boolean; onClose: () => void }) {
  const setGestures = useApp((s) => s.setGestures);
  const [editing, setEditing] = useState<GestureTrigger | null>(null);
  const g = device.gestures as GestureMap;

  return (
    <Sheet
      open={open}
      onClose={() => {
        setEditing(null);
        onClose();
      }}
      title={editing ? TRIGGERS.find((t) => t.key === editing)!.label : 'Gestures'}
      subtitle={editing ? 'When you do this on Nabi…' : 'Do more with a touch of the charm.'}
    >
      {editing ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.md }}>
          <RowGroup>
            {GESTURE_CHOICES.map((c) => (
              <Row
                key={c}
                label={c}
                onClick={() => {
                  setGestures(device.id, { ...g, [editing]: c });
                  setEditing(null);
                }}
                control={<Radio selected={g[editing] === c} />}
              />
            ))}
          </RowGroup>
          <button type="button" onClick={() => setEditing(null)} style={{ minHeight: 48 }}>
            <Text variant="label" color={color.textSecondary} align="center">
              Back to gestures
            </Text>
          </button>
        </div>
      ) : (
        <RowGroup>
          {TRIGGERS.map(({ key, label, Icon }) => (
            <Row key={key} icon={<Icon size={18} />} label={label} detail={g[key]} onClick={() => setEditing(key)} />
          ))}
        </RowGroup>
      )}
    </Sheet>
  );
}
