import { Navigation } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { Row, RowGroup } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { color, space } from '@/design/tokens';
import { useApp } from '@/store/appStore';
import { formatDistance, initials } from '@/lib/format';
import { IconButton } from '@/components/ui/TopBar';
import type { Amigo } from './types';

export function AmigoAvatar({ amigo, size = 40 }: { amigo: Amigo; size?: number }) {
  return (
    <span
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

/** "Find my Amigo" — friends & family who share with you; Nabi can ping them. */
export function AmigoSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const amigos = useApp((s) => s.amigos);
  const units = useApp((s) => s.settings.units);
  const sharing = amigos.filter((a) => a.sharing);
  const paused = amigos.filter((a) => !a.sharing);

  return (
    <Sheet open={open} onClose={onClose} title="Find my Amigo" subtitle="People sharing their location with you.">
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
        <RowGroup title="Sharing now">
          {sharing.map((a) => (
            <Row
              key={a.id}
              icon={<AmigoAvatar amigo={a} size={36} />}
              label={a.name}
              detail={`${a.place} · ${formatDistance(a.distanceM, units)}`}
              control={
                <IconButton label={`Directions to ${a.name}`} onClick={() => toast(`Opening directions to ${a.name}`)}>
                  <Navigation size={18} />
                </IconButton>
              }
            />
          ))}
        </RowGroup>
        {paused.length ? (
          <RowGroup title="Not sharing">
            {paused.map((a) => (
              <Row key={a.id} icon={<AmigoAvatar amigo={a} size={36} />} label={a.name} detail="Location paused" onClick={() => toast(`Asked ${a.name} to share`)} value="Ask" />
            ))}
          </RowGroup>
        ) : null}
        <Text variant="caption" color={color.textMuted} align="center">
          Tip: press and hold your Nabi to ping all your Amigos at once.
        </Text>
      </div>
    </Sheet>
  );
}
