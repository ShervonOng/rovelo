import { useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Glass } from '@/components/ui/Glass';
import { Button } from '@/components/ui/Button';
import { Radio, Row, RowGroup } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { color, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import { useAmigoNabi, useApp } from '@/store/appStore';
import { formatDistance, plural } from '@/lib/format';
import { ProductArt } from '@/features/devices/components/ProductArt';
import { AmigoAvatar, AmigoDetailSheet, InviteSheet, PendingRequests } from './AmigoSheet';
import { GroupSheet, isAdmin } from './GroupSheet';
import { BuzzGlyph } from './Buzz';

/**
 * Amigos tab — Find my Amigo lives here (it used to be a tile on Nabi).
 * Amigos, pending requests and groups (with their unique buzz) are all
 * managed here, through one designated Nabi.
 */
export function AmigosScreen() {
  const vp = useAppViewport();
  const push = useNav((s) => s.push);
  const nabi = useAmigoNabi();
  const devices = useApp((s) => s.devices);
  const nabis = devices.filter((d) => d.product === 'nabi');
  const amigos = useApp((s) => s.amigos);
  const groups = useApp((s) => s.groups);
  const units = useApp((s) => s.settings.units);
  const setAmigoNabi = useApp((s) => s.setAmigoNabi);
  const cancelInvite = useApp((s) => s.cancelInvite);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [amigoId, setAmigoId] = useState<string | null>(null);
  const [amigoOpen, setAmigoOpen] = useState(false);
  // which group the sheet shows (null = create new); kept while the sheet animates closed
  const [groupId, setGroupId] = useState<string | null>(null);
  const [groupOpen, setGroupOpen] = useState(false);
  const openGroup = (id: string | null) => (setGroupId(id), setGroupOpen(true));

  const sharing = nabi ? amigos.filter((a) => (nabi.amigoIds ?? []).includes(a.id)) : [];
  const pending = nabi?.invites ?? [];
  const groupName = (id?: string) => groups.find((g) => g.id === id)?.name;
  const summary = !nabi
    ? 'Pair a Nabi to find each other'
    : [plural(sharing.length, 'Amigo'), pending.length ? plural(pending.length, 'request') + ' pending' : ''].filter(Boolean).join(' · ');

  return (
    <Screen withTabBar>
      <div style={{ paddingTop: vp.compactHeight ? space.xs : space.lg, marginBottom: vp.compactHeight ? space.lg : space.xl }}>
        <Text variant="micro" color={color.textMuted}>
          Find my Amigo
        </Text>
        <Text variant="display" style={{ marginTop: space.xs }}>
          Your Amigos,
          <br />
          <span style={{ fontStyle: 'italic' }}>close by</span>
        </Text>
        <Text color={color.textSecondary} style={{ marginTop: space.xs }}>
          {summary}
        </Text>
      </div>

      {!nabi ? (
        <Glass tone="raised" style={{ padding: space.lg }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space.md, textAlign: 'center' }}>
            <ProductArt kind="nabi" size={88} />
            <Text variant="heading" align="center">
              Find my Amigo works with Nabi
            </Text>
            <Text variant="caption" color={color.textSecondary} align="center">
              Pair a Nabi, then invite friends and family so you can find each other — and give each group its own buzz.
            </Text>
            <Button onClick={() => push({ name: 'setup', product: 'nabi' })}>Add a Nabi</Button>
          </div>
        </Glass>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.xl }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
            <RowGroup title="Amigos">
              {sharing.length ? (
                sharing.map((a) => (
                  <Row
                    key={a.id}
                    avatar
                    icon={<AmigoAvatar amigo={a} size={36} />}
                    label={a.name}
                    detail={[groupName(a.groupId), formatDistance(a.distanceM, units)].filter(Boolean).join(' · ')}
                    onClick={() => (setAmigoId(a.id), setAmigoOpen(true))}
                  />
                ))
              ) : (
                <Row label="No Amigos yet" detail="Invite friends and family to find each other." />
              )}
            </RowGroup>
            <Button icon={<Plus size={18} />} onClick={() => setInviteOpen(true)}>
              Add Amigos
            </Button>
          </div>

          {pending.length ? (
            <PendingRequests
              invites={pending}
              groupName={groupName}
              onCancel={(id, email) => {
                cancelInvite(nabi.id, id);
                toast(`Request to ${email} cancelled`);
              }}
            />
          ) : null}

          <RowGroup title="Groups & buzz">
            {groups.map((g) => {
              const n = amigos.filter((a) => a.groupId === g.id).length;
              return (
                <Row
                  key={g.id}
                  icon={<Users size={18} />}
                  label={g.name}
                  detail={`${plural(n, 'Amigo')}${isAdmin(g) ? ' · Admin' : ''}`}
                  control={<BuzzGlyph pattern={g.buzz} width={48} />}
                  onClick={() => openGroup(g.id)}
                />
              );
            })}
            <Row icon={<Plus size={18} />} label="New group" detail={groups.length ? undefined : 'Give friends a shared, unique buzz'} onClick={() => openGroup(null)} />
          </RowGroup>

          {/* Exactly one Nabi is used for Find my Amigo */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: space.xs }}>
            <RowGroup title="Find my Amigo Nabi">
              {nabis.length > 1 ? (
                nabis.map((d) => (
                  <Row
                    key={d.id}
                    avatar
                    icon={<ProductArt kind="nabi" size={36} />}
                    label={d.name}
                    detail={d.id === nabi.id ? 'Used for Find my Amigo' : `Device ID ${d.code}`}
                    control={<Radio selected={d.id === nabi.id} />}
                    onClick={() => {
                      if (d.id === nabi.id) return;
                      setAmigoNabi(d.id);
                      toast(`${d.name} is now your Find my Amigo Nabi`);
                    }}
                  />
                ))
              ) : (
                <Row avatar icon={<ProductArt kind="nabi" size={36} />} label={nabi.name} detail="Used for Find my Amigo" />
              )}
            </RowGroup>
            <Text variant="caption" color={color.textMuted} style={{ paddingLeft: space.xxs }}>
              {nabis.length > 1 ? 'Only one Nabi can be used at a time. Your Amigos and requests move with it.' : 'Pair another Nabi to choose which one is used.'}
            </Text>
          </div>
        </div>
      )}

      {nabi ? (
        <>
          <InviteSheet device={nabi} open={inviteOpen} onClose={() => setInviteOpen(false)} />
          <AmigoDetailSheet amigoId={amigoId} device={nabi} open={amigoOpen} onClose={() => setAmigoOpen(false)} />
        </>
      ) : null}
      <GroupSheet groupId={groupId} open={groupOpen} onClose={() => setGroupOpen(false)} />
    </Screen>
  );
}
