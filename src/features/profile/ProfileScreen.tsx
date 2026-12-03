import { useState } from 'react';
import { LogOut, Plus, UserRoundPen, Users } from 'lucide-react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Glass } from '@/components/ui/Glass';
import { Row, RowGroup } from '@/components/ui/Form';
import { color, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import { useApp } from '@/store/appStore';
import { Avatar, EditProfileSheet, ProfilePhotoSheet } from './ProfilePhoto';
import { plural } from '@/lib/format';
import { GroupSheet, isAdmin } from '@/features/amigos/GroupSheet';

export function ProfileScreen() {
  const vp = useAppViewport();
  const reset = useNav((s) => s.reset);
  const { user, devices, signOut } = useApp();
  const [photoOpen, setPhotoOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const groups = useApp((s) => s.groups);
  const amigos = useApp((s) => s.amigos);
  // which group the sheet shows (null = create new); kept while the sheet animates closed
  const [groupId, setGroupId] = useState<string | null>(null);
  const [groupOpen, setGroupOpen] = useState(false);
  const openGroup = (id: string | null) => {
    setGroupId(id);
    setGroupOpen(true);
  };
  if (!user) return null;

  const stats = [
    { label: 'Devices', value: devices.length },
    { label: 'Connected', value: devices.filter((d) => d.connected).length },
    { label: 'Amigos', value: new Set(devices.flatMap((d) => d.amigoIds ?? [])).size },
  ];

  return (
    <Screen withTabBar>
      <div style={{ display: 'flex', alignItems: 'center', gap: space.md, paddingTop: vp.compactHeight ? space.xs : space.lg, marginBottom: space.xl }}>
        <Avatar user={user} onClick={() => setPhotoOpen(true)} badge />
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
        <RowGroup title="Amigo groups">
          {groups.map((g) => {
            const n = amigos.filter((a) => a.groupId === g.id).length;
            return (
              <Row
                key={g.id}
                icon={<Users size={18} />}
                label={g.name}
                detail={`${plural(n, 'Amigo')}${isAdmin(g) ? ' · Admin' : ''}`}
                onClick={() => openGroup(g.id)}
              />
            );
          })}
          <Row icon={<Plus size={18} />} label="New group" detail={groups.length ? undefined : 'Give friends a shared, unique buzz'} onClick={() => openGroup(null)} />
        </RowGroup>
        <RowGroup title="Account">
          <Row icon={<UserRoundPen size={18} />} label="Edit profile" onClick={() => setEditOpen(true)} />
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
      <ProfilePhotoSheet open={photoOpen} onClose={() => setPhotoOpen(false)} />
      <EditProfileSheet open={editOpen} onClose={() => setEditOpen(false)} />
      <GroupSheet groupId={groupId} open={groupOpen} onClose={() => setGroupOpen(false)} />
    </Screen>
  );
}
