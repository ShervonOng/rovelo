import { useState } from 'react';
import { ChevronDown, Plus, UserPlus } from 'lucide-react';
import { motion as m } from 'motion/react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Glass } from '@/components/ui/Glass';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { Radio, Row, RowGroup } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { color, radius, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import { useAmigoNabi, useApp } from '@/store/appStore';
import { formatDistance, plural } from '@/lib/format';
import { ProductArt } from '@/features/devices/components/ProductArt';
import type { Device } from '@/features/devices/types';
import { AmigoAvatar, AmigoDetailSheet, sentAgo } from './AmigoSheet';
import { InviteSheet } from './InviteFlow';
import { GroupSheet } from './GroupSheet';
import { BuzzGlyph } from './Buzz';
import { AmigoNotes, useAmigoNotes } from './notes/AmigoNotes';
import type { Amigo, AmigoGroup } from './types';

const TILE_H = 164;

/**
 * Amigos tab (layout B3): title, which Nabi is used, temporary notifications,
 * then a 2-column grid — "Add an Amigo" first, one card per group, New group.
 */
export function AmigosScreen() {
  const vp = useAppViewport();
  const push = useNav((s) => s.push);
  const nabi = useAmigoNabi();
  const amigos = useApp((s) => s.amigos);
  const groups = useApp((s) => s.groups);
  const units = useApp((s) => s.settings.units);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [amigoId, setAmigoId] = useState<string | null>(null);
  const [amigoOpen, setAmigoOpen] = useState(false);
  const [inviteId, setInviteId] = useState<string | null>(null);
  const [inviteActionsOpen, setInviteActionsOpen] = useState(false);
  // which group the sheet shows (null = create new); kept while the sheet animates closed
  const [groupId, setGroupId] = useState<string | null>(null);
  const [groupOpen, setGroupOpen] = useState(false);
  const openGroup = (id: string | null) => (setGroupId(id), setGroupOpen(true));
  const [peopleOpen, setPeopleOpen] = useState(false);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const notes = useAmigoNotes(nabi, dismissed);

  const sharing = nabi ? amigos.filter((a) => (nabi.amigoIds ?? []).includes(a.id)) : [];
  const ungrouped = sharing.filter((a) => !a.groupId || !groups.some((g) => g.id === a.groupId));

  return (
    <Screen withTabBar>
      <div style={{ paddingTop: vp.compactHeight ? space.xs : space.lg, marginBottom: space.md }}>
        <Text variant="micro" color={color.textMuted}>
          Find my Amigo
        </Text>
        <Text variant="display" style={{ marginTop: space.xs }}>
          Your Amigos,
          <br />
          <span style={{ fontStyle: 'italic' }}>close by</span>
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
        <>
          <NabiPill nabi={nabi} onClick={() => setPickerOpen(true)} />

          <div style={{ marginTop: space.md }}>
            <AmigoNotes
              notes={notes}
              onDismiss={(ids) => setDismissed((d) => [...d, ...ids])}
              onOpenAmigo={(id) => (setAmigoId(id), setAmigoOpen(true))}
              onOpenInvite={(id) => (setInviteId(id), setInviteActionsOpen(true))}
            />
          </div>

          <div style={{ marginTop: space.md, display: 'grid', gridTemplateColumns: `repeat(2, minmax(0, 1fr))`, gap: space.sm }}>
            <AddCard onClick={() => setInviteOpen(true)} />
            {groups.map((g) => (
              <GroupCard key={g.id} group={g} members={amigos.filter((a) => a.groupId === g.id)} units={units} onClick={() => openGroup(g.id)} />
            ))}
            {ungrouped.length ? (
              <GroupCard
                group={{ id: 'none', name: 'No group', adminIds: [] }}
                members={ungrouped}
                units={units}
                onClick={() => setPeopleOpen(true)}
              />
            ) : null}
            <Tile
              onClick={() => openGroup(null)}
              ariaLabel="New group"
              style={{ border: '1.5px dashed rgba(255,244,236,0.28)', background: 'none', alignItems: 'center', justifyContent: 'center', gap: space.xs }}
            >
              <Plus size={22} color={color.textSecondary} />
              <Text variant="label" color={color.textSecondary}>
                New group
              </Text>
            </Tile>
          </div>
          {sharing.length === 0 ? (
            <Text variant="caption" color={color.textMuted} style={{ marginTop: space.md, textAlign: 'center' }}>
              No one’s sharing yet — add an Amigo to find each other.
            </Text>
          ) : null}
        </>
      )}

      {nabi ? (
        <>
          <InviteSheet device={nabi} open={inviteOpen} onClose={() => setInviteOpen(false)} onScan={() => push({ name: 'scan' })} />
          <PeopleSheet
            title="No group"
            subtitle={`${plural(ungrouped.length, 'Amigo')} · standard buzz · tap someone to move them into a group`}
            people={ungrouped}
            open={peopleOpen}
            onClose={() => setPeopleOpen(false)}
            onPick={(id) => (setPeopleOpen(false), setAmigoId(id), setAmigoOpen(true))}
          />
          <AmigoDetailSheet amigoId={amigoId} device={nabi} open={amigoOpen} onClose={() => setAmigoOpen(false)} />
          <NabiPickerSheet current={nabi} open={pickerOpen} onClose={() => setPickerOpen(false)} />
          <InviteActionsSheet nabi={nabi} inviteId={inviteId} open={inviteActionsOpen} onClose={() => setInviteActionsOpen(false)} />
        </>
      ) : null}
      <GroupSheet groupId={groupId} open={groupOpen} onClose={() => setGroupOpen(false)} />
    </Screen>
  );
}

/** "Using House keys ▾" — which Nabi Find my Amigo runs through. */
function NabiPill({ nabi, onClick }: { nabi: Device; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Find my Amigo uses ${nabi.name}. Change`}
      style={{
        alignSelf: 'flex-start',
        width: 'fit-content',
        minHeight: 40,
        padding: '0 12px 0 10px',
        borderRadius: radius.pill,
        display: 'inline-flex',
        alignItems: 'center',
        gap: space.xs,
        fontSize: 13,
        fontWeight: 600,
        color: color.text,
        background: 'linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.04))',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), inset 0 0 0 1px rgba(255,255,255,0.08)',
      }}
    >
      <ProductArt kind="nabi" size={20} />
      Using {nabi.name}
      <ChevronDown size={14} strokeWidth={2} />
    </button>
  );
}

function Tile({ onClick, ariaLabel, style, children }: { onClick: () => void; ariaLabel: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return (
    <m.button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      whileTap={{ scale: 0.97 }}
      style={{
        height: TILE_H,
        padding: space.md,
        borderRadius: radius.lg,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        textAlign: 'left',
        ...style,
      }}
    >
      {children}
    </m.button>
  );
}

function AddCard({ onClick }: { onClick: () => void }) {
  return (
    <Tile onClick={onClick} ariaLabel="Add an Amigo" style={{ background: color.accent, color: color.onAccent }}>
      <span style={{ width: 44, height: 44, borderRadius: 22, display: 'grid', placeItems: 'center', background: 'rgba(58,14,13,0.12)' }}>
        <UserPlus size={22} strokeWidth={2} />
      </span>
      <span>
        <Text variant="heading" color={color.onAccent}>
          Add an Amigo
        </Text>
        <Text variant="caption" color="rgba(58,14,13,0.75)" style={{ marginTop: 2 }}>
          Scan a code or invite by email
        </Text>
      </span>
    </Tile>
  );
}

function GroupCard({ group, members, units, onClick }: { group: AmigoGroup; members: Amigo[]; units: 'metric' | 'imperial'; onClick: () => void }) {
  const nearest = members.length ? Math.min(...members.map((a) => a.distanceM)) : null;
  return (
    <Tile
      onClick={onClick}
      ariaLabel={`${group.name}: ${plural(members.length, 'Amigo')}`}
      style={{
        background: 'linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.04))',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), inset 0 0 0 1px rgba(255,255,255,0.08)',
        color: color.text,
      }}
    >
      <span style={{ display: 'flex', minHeight: 38 }}>
        {members.slice(0, 3).map((a, i) => (
          <span key={a.id} style={{ marginLeft: i ? -10 : 0, borderRadius: '50%', boxShadow: '0 0 0 2.5px #3A0E0D' }}>
            <AmigoAvatar amigo={a} size={38} />
          </span>
        ))}
      </span>
      <span style={{ minWidth: 0 }}>
        <Text variant="heading" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {group.name}
        </Text>
        <Text variant="caption" color={color.textMuted} style={{ marginTop: 2 }}>
          {plural(members.length, 'Amigo')}
          {nearest !== null ? (
            <>
              <br />
              Nearest {formatDistance(nearest, units)}
            </>
          ) : null}
        </Text>
        {group.buzz?.length ? (
          <span style={{ display: 'block', marginTop: space.xs }}>
            <BuzzGlyph pattern={group.buzz} width={96} />
          </span>
        ) : null}
      </span>
    </Tile>
  );
}

/** Everyone on a card (e.g. No group) — tap a person for directions, their group, or stop sharing. */
function PeopleSheet({
  title,
  subtitle,
  people,
  open,
  onClose,
  onPick,
}: {
  title: string;
  subtitle: string;
  people: Amigo[];
  open: boolean;
  onClose: () => void;
  onPick: (amigoId: string) => void;
}) {
  const units = useApp((s) => s.settings.units);
  return (
    <Sheet open={open} onClose={onClose} title={title} subtitle={subtitle}>
      <RowGroup>
        {[...people]
          .sort((a, b) => a.distanceM - b.distanceM)
          .map((a) => (
            <Row
              key={a.id}
              avatar
              icon={<AmigoAvatar amigo={a} size={36} />}
              label={a.name}
              detail={[a.place, formatDistance(a.distanceM, units)].filter(Boolean).join(' · ')}
              onClick={() => onPick(a.id)}
            />
          ))}
      </RowGroup>
    </Sheet>
  );
}

/** Choose which Nabi Find my Amigo uses — exactly one at a time. */
function NabiPickerSheet({ current, open, onClose }: { current: Device; open: boolean; onClose: () => void }) {
  const devices = useApp((s) => s.devices);
  const setAmigoNabi = useApp((s) => s.setAmigoNabi);
  const nabis = devices.filter((d) => d.product === 'nabi');
  return (
    <Sheet open={open} onClose={onClose} title="Find my Amigo Nabi" subtitle="Only one Nabi can be used at a time. Your Amigos and requests move with it.">
      <RowGroup>
        {nabis.map((d) => (
          <Row
            key={d.id}
            avatar
            icon={<ProductArt kind="nabi" size={36} />}
            label={d.name}
            detail={d.id === current.id ? 'Used for Find my Amigo' : `Device ID ${d.code}`}
            control={<Radio selected={d.id === current.id} />}
            onClick={() => {
              if (d.id !== current.id) {
                setAmigoNabi(d.id);
                toast(`${d.name} is now your Find my Amigo Nabi`);
              }
              onClose();
            }}
          />
        ))}
      </RowGroup>
      {nabis.length < 2 ? (
        <Text variant="caption" color={color.textMuted} style={{ marginTop: space.sm, paddingLeft: space.xxs }}>
          Pair another Nabi to choose which one is used.
        </Text>
      ) : null}
    </Sheet>
  );
}

/** Your pending invite — remind them, or cancel it. */
function InviteActionsSheet({ nabi, inviteId, open, onClose }: { nabi: Device; inviteId: string | null; open: boolean; onClose: () => void }) {
  const cancelInvite = useApp((s) => s.cancelInvite);
  const groups = useApp((s) => s.groups);
  const inv = (nabi.invites ?? []).find((i) => i.id === inviteId);
  if (!inv) return null;
  const group = groups.find((g) => g.id === inv.groupId)?.name;
  return (
    <Sheet open={open} onClose={onClose} title={`Invite to ${inv.email}`} subtitle={[group, sentAgo(inv.sentAt), 'waiting for reply'].filter(Boolean).join(' · ')}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
        <Button
          onClick={() => {
            toast(`Reminder sent to ${inv.email}`);
            onClose();
          }}
        >
          Send a reminder
        </Button>
        <Button
          variant="glass"
          onClick={() => {
            cancelInvite(nabi.id, inv.id);
            toast(`Invite to ${inv.email} cancelled`);
            onClose();
          }}
        >
          Cancel invite
        </Button>
      </div>
    </Sheet>
  );
}
