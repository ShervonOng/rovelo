import { useEffect, useState } from 'react';
import { BellRing, Cpu, PencilLine, Trash2 } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { Row, RowGroup, TextField, Toggle } from '@/components/ui/Form';
import { Text } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { color, space } from '@/design/tokens';
import { useApp } from '@/store/appStore';
import { PRODUCTS, firmwareOf, needsUpdate } from '../catalog';
import type { Device } from '../types';

/** The product page's Settings tile — the less frequent controls live here, off the main screen. */
export function DeviceSettingsSheet({
  device,
  open,
  onClose,
  onFirmware,
  onRemoved,
}: {
  device: Device;
  open: boolean;
  onClose: () => void;
  onFirmware: () => void;
  onRemoved: () => void;
}) {
  const autoUpdate = useApp((s) => s.settings.autoUpdate);
  const due = needsUpdate(device) && !(autoUpdate && device.connected);
  const update = useApp((s) => s.updateDevice);
  const remove = useApp((s) => s.removeDevice);
  const [mode, setMode] = useState<'menu' | 'rename' | 'remove'>('menu');
  const [name, setName] = useState(device.name);

  useEffect(() => {
    if (open) {
      setMode('menu');
      setName(device.name);
    }
  }, [open, device.name]);

  const titles = { menu: 'Settings', rename: 'Rename', remove: `Remove ${device.name}?` } as const;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={titles[mode]}
      subtitle={mode === 'menu' ? `${PRODUCTS[device.product].name} · Device ID ${device.code}` : undefined}
    >
      {mode === 'menu' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
          <RowGroup>
            <Row icon={<PencilLine size={18} />} label="Name" value={device.name} onClick={() => setMode('rename')} />
            <Row
              icon={<BellRing size={18} />}
              label="Left-behind alert"
              detail="A gentle nudge if you walk away without it"
              control={<Toggle label="Left-behind alert" on={device.leftBehindAlert} onChange={(v) => update(device.id, { leftBehindAlert: v })} />}
            />
          </RowGroup>
          <RowGroup>
            <Row
              icon={<Cpu size={18} />}
              label="Firmware version"
              detail={due ? (autoUpdate ? 'Updates automatically when back in range' : 'Update available') : 'You’re up to date'}
              value={firmwareOf(device)}
              control={due && !autoUpdate ? <span aria-label="Needs attention" style={{ width: 10, height: 10, borderRadius: 5, background: color.accent, flexShrink: 0 }} /> : undefined}
              onClick={onFirmware}
            />
          </RowGroup>
          <RowGroup>
            <Row icon={<Trash2 size={18} />} label="Remove device" danger onClick={() => setMode('remove')} />
          </RowGroup>
        </div>
      ) : mode === 'rename' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
          <TextField label="What is it attached to?" value={name} onChange={setName} placeholder="e.g. House keys" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: space.xs }}>
            {['House keys', 'Wallet', 'Passport', 'Backpack'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setName(s)}
                style={{ minHeight: 40, padding: '0 14px', borderRadius: 999, background: name === s ? color.accent : color.surface, color: name === s ? color.onAccent : color.text, boxShadow: `inset 0 0 0 1px ${color.hairline}`, fontWeight: 600, fontSize: 14 }}
              >
                {s}
              </button>
            ))}
          </div>
          <Button
            disabled={!name.trim()}
            onClick={() => {
              update(device.id, { name: name.trim() });
              toast('Saved');
              setMode('menu');
            }}
          >
            Save name
          </Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
          <Text color={color.textSecondary} style={{ marginBottom: space.sm }}>
            It will stop appearing in Rovelo. You can pair it again any time.
          </Text>
          <Button
            style={{ background: color.danger, color: '#3A0E0D' }}
            onClick={() => {
              onClose();
              onRemoved();
              setTimeout(() => remove(device.id), 50);
              toast(`${device.name} removed`);
            }}
          >
            Remove
          </Button>
          <Button variant="text" onClick={() => setMode('menu')}>
            Keep it
          </Button>
        </div>
      )}
    </Sheet>
  );
}
