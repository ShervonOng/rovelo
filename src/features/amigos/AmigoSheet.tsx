import { useEffect, useState } from 'react';
import { Navigation, UserMinus } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Row, RowGroup } from '@/components/ui/Form';
import { Dropdown } from '@/components/ui/Dropdown';
import { toast } from '@/components/ui/Toast';
import { color, space } from '@/design/tokens';
import { useApp } from '@/store/appStore';
import { formatDistance, initials } from '@/lib/format';
import type { Device } from '@/features/devices/types';
import type { Amigo } from './types';

export function AmigoAvatar({ amigo, size = 40 }: { amigo: Amigo; size?: number }) {
  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        display: 'grid',
        placeItems: 'center',
        background: amigo.tint,
        color: '#3A0E0D',
        fontWeight: 700,
        fontSize: size * 0.36,
        flexShrink: 0,
      }}
    >
      {initials(amigo.name)}
    </span>
  );
}

export function sentAgo(ts: number, now = Date.now()) {
  const m = Math.round((now - ts) / 60000);
  if (m < 1) return 'Sent just now';
  if (m < 60) return `Sent ${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `Sent ${h} h ago`;
  const d = Math.round(h / 24);
  return `Sent ${d} day${d === 1 ? '' : 's'} ago`;
}

export const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());

/** One Amigo: which group they're in, directions, and stop sharing. */
export function AmigoDetailSheet({ amigoId, device, open, onClose }: { amigoId: string | null; device: Device; open: boolean; onClose: () => void }) {
  const amigo = useApp((s) => s.amigos.find((a) => a.id === amigoId));
  const units = useApp((s) => s.settings.units);
  const groups = useApp((s) => s.groups);
  const setAmigoGroup = useApp((s) => s.setAmigoGroup);
  const removeAmigo = useApp((s) => s.removeAmigoFromDevice);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (open) setConfirm(false);
  }, [open]);
  if (!amigo) return null;
  return (
    <Sheet open={open} onClose={onClose} title={amigo.name} subtitle={[amigo.place, formatDistance(amigo.distanceM, units)].filter(Boolean).join(' · ')}>
      {confirm ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
          <Text color={color.textSecondary} style={{ marginBottom: space.sm }}>
            You and {amigo.name} will no longer see each other in Find my Amigo. You can invite them again any time.
          </Text>
          <Button
            style={{ background: color.danger, color: '#3A0E0D' }}
            onClick={() => {
              removeAmigo(device.id, amigo.id);
              toast(`Stopped sharing with ${amigo.name}`);
              onClose();
            }}
          >
            Stop sharing
          </Button>
          <Button variant="text" onClick={() => setConfirm(false)}>
            Keep sharing
          </Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
          <Button variant="glass" icon={<Navigation size={18} />} onClick={() => toast(`Opening directions to ${amigo.name}`)}>
            Directions
          </Button>
          <Dropdown
            label="Group"
            value={amigo.groupId ?? ''}
            onChange={(v) => {
              setAmigoGroup(amigo.id, v || undefined);
              toast(v ? `${amigo.name} moved to ${groups.find((g) => g.id === v)?.name}` : `${amigo.name} is now an individual Amigo`);
            }}
            options={[...groups.map((g) => ({ value: g.id, label: g.name })), { value: '', label: 'No group' }]}
          />
          <RowGroup>
            <Row icon={<UserMinus size={18} />} label="Stop sharing" danger onClick={() => setConfirm(true)} />
          </RowGroup>
        </div>
      )}
    </Sheet>
  );
}

