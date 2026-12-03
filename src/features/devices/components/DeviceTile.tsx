import { Plus } from 'lucide-react';
import { Glass } from '@/components/ui/Glass';
import { Text } from '@/components/ui/Text';
import { Pill, StatusPill } from '@/components/ui/Pill';
import { Battery } from '@/components/ui/Battery';
import { color, space } from '@/design/tokens';
import { formatDistance, formatLastSeen } from '@/lib/format';
import { useApp } from '@/store/appStore';
import { ProductArt } from './ProductArt';
import type { Device } from '../types';

/** Square glass tile from the board: status pill, battery, product, name. */
export function DeviceTile({ device, onOpen, artSize = 72 }: { device: Device; onOpen: () => void; artSize?: number }) {
  const units = useApp((s) => s.settings.units);
  return (
    <Glass onClick={onOpen} ariaLabel={`${device.name}, ${device.connected ? 'connected' : 'out of range'}`} style={{ aspectRatio: '1 / 1.08', padding: space.sm }}>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ display: 'flex' }}>
          {device.lost ? <Pill tone="away">Lost mode</Pill> : <StatusPill connected={device.connected} />}
        </div>
        <div style={{ flex: 1, display: 'grid', placeItems: 'center', minHeight: 0, opacity: device.connected ? 1 : 0.7 }}>
          <ProductArt kind={device.product} size={artSize} />
        </div>
        <Text variant="label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {device.name}
        </Text>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginTop: 2 }}>
          <Text variant="caption" color={color.textMuted} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {device.connected ? formatDistance(device.distanceM, units) : `Seen ${formatLastSeen(device.lastSeenAt)}`}
          </Text>
          <Battery pct={device.batteryPct} />
        </div>
      </div>
    </Glass>
  );
}

export function AddTile({ onClick, large }: { onClick: () => void; large?: boolean }) {
  return (
    <Glass
      onClick={onClick}
      ariaLabel="Add a device"
      style={{
        aspectRatio: large ? undefined : '1 / 1.08',
        padding: large ? space.xl : space.sm,
        background: 'rgba(255,255,255,0.06)',
        boxShadow: `inset 0 0 0 1.5px ${color.hairline}`,
        borderStyle: 'none',
      }}
    >
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: space.sm, textAlign: 'center' }}>
        <span
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            display: 'grid',
            placeItems: 'center',
            background: color.accent,
            color: color.onAccent,
          }}
        >
          <Plus size={26} strokeWidth={2} />
        </span>
        <Text variant="label">Add a device</Text>
        {large ? (
          <Text variant="caption" color={color.textMuted}>
            Pair a Quicpin or Nabi in under a minute.
          </Text>
        ) : null}
      </div>
    </Glass>
  );
}
