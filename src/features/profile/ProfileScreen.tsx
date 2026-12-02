import { LogOut, UserRoundPen } from 'lucide-react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Glass } from '@/components/ui/Glass';
import { Row, RowGroup, Toggle } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { color, font, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import { useApp } from '@/store/appStore';
import { initials } from '@/lib/format';
import { AmigoAvatar } from '@/features/amigos/AmigoSheet';

export function ProfileScreen() {
  const vp = useAppViewport();
  const reset = useNav((s) => s.reset);
  const { user, devices, amigos, signOut, toggleAmigoSharing } = useApp();
  if (!user) return null;

  const stats = [
    { label: 'Devices', value: devices.length },
    { label: 'Connected', value: devices.filter((d) => d.connected).length },
    { label: 'Amigos', value: amigos.filter((a) => a.sharing).length },
  ];

  return (
    <Screen withTabBar>
      <div style={{ display: 'flex', alignItems: 'center', gap: space.md, paddingTop: vp.compactHeight ? space.xs : space.lg, marginBottom: space.xl }}>
        <span
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            display: 'grid',
            placeItems: 'center',
            background: color.accent,
            color: color.onAccent,
            fontFamily: font.serif,
            fontStyle: 'italic',
            fontSize: 28,
            flexShrink: 0,
          }}
        >
          {initials(user.name)}
        </span>
        <div style={{ minWidth: 0 }}>
          <Text variant="title">{user.name}</Text>
          <Text variant="caption" color={color.textMuted} style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user.email}
          </Text>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: space.sm, marginBottom: space.xl }}>
        {stats.map((s) => (
          <Glass key={s.label} style={{ padding: `${space.md}px ${space.sm}px`, textAlign: 'center' }}>
            <Text variant="title" align="center">
              {s.value}
            </Text>
            <Text variant="caption" align="center" color={color.textMuted}>
              {s.label}
            </Text>
          </Glass>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: space.xl }}>
        <RowGroup title="Share my location with">
          {amigos.map((a) => (
            <Row
              key={a.id}
              icon={<AmigoAvatar amigo={a} size={36} />}
              label={a.name}
              detail={a.relation}
              control={<Toggle label={`Share with ${a.name}`} on={a.sharing} onChange={() => toggleAmigoSharing(a.id)} />}
            />
          ))}
        </RowGroup>
        <RowGroup title="Account">
          <Row icon={<UserRoundPen size={18} />} label="Edit profile" onClick={() => toast('Profile editing is coming soon')} />
          <Row
            icon={<LogOut size={18} />}
            label="Sign out"
            onClick={() => {
              signOut();
              reset({ name: 'welcome' });
            }}
          />
        </RowGroup>
      </div>
    </Screen>
  );
}
