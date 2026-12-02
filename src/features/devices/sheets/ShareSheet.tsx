import { useState } from 'react';
import { Clock3, Infinity as InfinityIcon, Sun } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { Radio, Row, RowGroup } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { space } from '@/design/tokens';
import { useApp } from '@/store/appStore';
import type { Device } from '../types';

const DURATIONS = [
  { key: '1h', label: 'For 1 hour', Icon: Clock3 },
  { key: 'day', label: 'Until end of day', Icon: Sun },
  { key: 'always', label: 'Until I stop', Icon: InfinityIcon },
] as const;

/** Share this tracker's live location — 3 choices only, one confirm. */
export function ShareSheet({ device, open, onClose }: { device: Device; open: boolean; onClose: () => void }) {
  const amigos = useApp((s) => s.amigos);
  const update = useApp((s) => s.updateDevice);
  const [to, setTo] = useState<string[]>([]);
  const [dur, setDur] = useState<(typeof DURATIONS)[number]['key']>('1h');

  if (device.sharing) {
    return (
      <Sheet open={open} onClose={onClose} title="Sharing is on" subtitle={`${device.name}'s location is visible to your chosen Amigos.`}>
        <Button
          variant="glass"
          onClick={() => {
            update(device.id, { sharing: false });
            toast('Stopped sharing');
            onClose();
          }}
        >
          Stop sharing
        </Button>
      </Sheet>
    );
  }

  return (
    <Sheet open={open} onClose={onClose} title="Share location" subtitle={`Let people you trust see where ${device.name} is.`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
        <RowGroup title="With">
          {amigos.map((a) => (
            <Row
              key={a.id}
              label={a.name}
              detail={a.relation}
              onClick={() => setTo((t) => (t.includes(a.id) ? t.filter((x) => x !== a.id) : [...t, a.id]))}
              control={<Radio selected={to.includes(a.id)} />}
            />
          ))}
        </RowGroup>
        <RowGroup title="For how long">
          {DURATIONS.map(({ key, label, Icon }) => (
            <Row key={key} icon={<Icon size={18} />} label={label} onClick={() => setDur(key)} control={<Radio selected={dur === key} />} />
          ))}
        </RowGroup>
        <Button
          disabled={!to.length}
          onClick={() => {
            update(device.id, { sharing: true });
            toast(`Sharing with ${to.length} ${to.length === 1 ? 'person' : 'people'}`);
            onClose();
          }}
        >
          {to.length ? `Share with ${to.length}` : 'Choose someone'}
        </Button>
      </div>
    </Sheet>
  );
}
