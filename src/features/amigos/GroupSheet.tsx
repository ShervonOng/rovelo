import { useEffect, useState } from 'react';
import { Lock, PencilLine, Plus, ShieldCheck, Trash2, UserMinus, Users, Vibrate } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Row, RowGroup, TextField, Toggle } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { color, space } from '@/design/tokens';
import { useApp } from '@/store/appStore';
import { playBuzz } from '@/lib/buzz';
import { plural } from '@/lib/format';
import { Avatar } from '@/features/profile/ProfilePhoto';
import { AmigoAvatar } from './AmigoSheet';
import { BuzzGlyph, BuzzRecorder } from './Buzz';
import { ME, type AmigoGroup } from './types';

type Step = 'overview' | 'rename' | 'buzz' | 'members' | 'member' | 'add' | 'delete' | 'create';

export const isAdmin = (g: AmigoGroup, id: string = ME) => (g.adminIds ?? [ME]).includes(id);

/**
 * Group settings (Profile → Amigo groups). Admins can rename, change the
 * unique buzz, manage Amigos, appoint admins and delete the group; members
 * get a read-only view and can play the buzz.
 * Pass `groupId={null}` to create a new group.
 */
export function GroupSheet({ groupId, open, onClose }: { groupId: string | null; open: boolean; onClose: () => void }) {
  const user = useApp((s) => s.user);
  const amigos = useApp((s) => s.amigos);
  const groups = useApp((s) => s.groups);
  const { createGroup, renameGroup, setGroupBuzz, setGroupAdmin, deleteGroup, setAmigoGroup } = useApp();

  const [id, setId] = useState<string | null>(groupId);
  const [step, setStep] = useState<Step>(groupId ? 'overview' : 'create');
  const [memberId, setMemberId] = useState<string>(ME);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string>();
  const [buzz, setBuzz] = useState<number[] | undefined>();

  useEffect(() => {
    if (!open) return;
    setId(groupId);
    setStep(groupId ? 'overview' : 'create');
    setName('');
    setBuzz(undefined);
    setNameError(undefined);
  }, [open, groupId]);

  const g = groups.find((x) => x.id === id);
  if (!user) return null;

  // ── Create ──────────────────────────────────────────────
  if (step === 'create' || !g) {
    return (
      <Sheet open={open} onClose={onClose} title="New group" subtitle="Friends in a group share one unique buzz.">
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
          <TextField label="Group name" value={name} onChange={(v) => (setName(v), setNameError(undefined))} placeholder="e.g. Weekend hikers" error={nameError} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: space.xs }}>
            <Text variant="caption" color={color.textSecondary}>
              Unique buzz <span style={{ color: color.textMuted }}>· optional</span>
            </Text>
            <BuzzRecorder value={buzz} onChange={setBuzz} />
          </div>
          <Button
            onClick={() => {
              if (!name.trim()) return setNameError('Give your group a name');
              if (groups.some((x) => x.name.toLowerCase() === name.trim().toLowerCase())) return setNameError('You already have a group with this name');
              const newId = createGroup(name, buzz);
              toast(`${name.trim()} created — you’re its admin`);
              setId(newId);
              setStep('overview');
            }}
          >
            Create group
          </Button>
        </div>
      </Sheet>
    );
  }

  const admin = isAdmin(g);
  const members = amigos.filter((a) => a.groupId === g.id);
  const adminNames = [...(admin ? ['You'] : []), ...members.filter((a) => isAdmin(g, a.id)).map((a) => a.name)];
  const adminCount = (g.adminIds ?? [ME]).length;
  const back = (to: Step) => () => setStep(to);
  const memberName = memberId === ME ? 'You' : amigos.find((a) => a.id === memberId)?.name ?? '';

  // ── Rename ──────────────────────────────────────────────
  if (step === 'rename') {
    return (
      <Sheet open={open} onClose={onClose} onBack={back('overview')} title="Group name">
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
          <TextField label="Group name" value={name} onChange={(v) => (setName(v), setNameError(undefined))} error={nameError} />
          <Button
            onClick={() => {
              if (!name.trim()) return setNameError('Give your group a name');
              renameGroup(g.id, name);
              toast('Group renamed');
              setStep('overview');
            }}
          >
            Save
          </Button>
        </div>
      </Sheet>
    );
  }

  // ── Unique buzz ─────────────────────────────────────────
  if (step === 'buzz') {
    return (
      <Sheet open={open} onClose={onClose} onBack={back('overview')} title="Unique buzz" subtitle={`Everyone in ${g.name} feels this when someone in the group pings.`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
          <BuzzRecorder value={buzz} onChange={setBuzz} />
          <Button
            onClick={() => {
              setGroupBuzz(g.id, buzz);
              toast(buzz ? 'Buzz saved' : 'Buzz removed');
              setStep('overview');
            }}
          >
            Save buzz
          </Button>
        </div>
      </Sheet>
    );
  }

  // ── One member ──────────────────────────────────────────
  if (step === 'member') {
    const memberIsAdmin = isAdmin(g, memberId);
    return (
      <Sheet open={open} onClose={onClose} onBack={back('members')} title={memberName} subtitle={`${g.name} · ${memberIsAdmin ? 'Admin' : 'Member'}`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
          <RowGroup>
            <Row
              icon={<ShieldCheck size={18} />}
              label="Admin"
              detail="Can rename, change the buzz, add, remove and delete"
              control={
                <Toggle
                  label="Admin"
                  on={memberIsAdmin}
                  onChange={(v) => {
                    if (!v && adminCount <= 1) return toast('A group needs at least one admin');
                    setGroupAdmin(g.id, memberId, v);
                    toast(v ? `${memberName} is now an admin` : `${memberName} is no longer an admin`);
                    if (memberId === ME && !v) setStep('overview');
                  }}
                />
              }
            />
          </RowGroup>
          {memberId !== ME ? (
            <RowGroup>
              <Row
                icon={<UserMinus size={18} />}
                label={`Remove from ${g.name}`}
                detail="They stay your Amigo"
                danger
                onClick={() => {
                  if (isAdmin(g, memberId) && adminCount <= 1) return toast('A group needs at least one admin');
                  if (isAdmin(g, memberId)) setGroupAdmin(g.id, memberId, false);
                  setAmigoGroup(memberId, undefined);
                  toast(`${memberName} removed from ${g.name}`);
                  setStep('members');
                }}
              />
            </RowGroup>
          ) : null}
        </div>
      </Sheet>
    );
  }

  // ── Add Amigos ──────────────────────────────────────────
  if (step === 'add') {
    const others = amigos.filter((a) => a.groupId !== g.id);
    return (
      <Sheet open={open} onClose={onClose} onBack={back('members')} title="Add Amigos" subtitle={`Choose who joins ${g.name}.`}>
        {others.length ? (
          <RowGroup>
            {others.map((a) => {
              const from = groups.find((x) => x.id === a.groupId)?.name;
              return (
                <Row
                  key={a.id}
                  avatar
              icon={<AmigoAvatar amigo={a} size={36} />}
                  label={a.name}
                  detail={from ? `Moves from ${from}` : 'No group yet'}
                  control={<Plus size={18} color={color.accent} />}
                  onClick={() => {
                    const old = groups.find((x) => x.id === a.groupId);
                    if (old && isAdmin(old, a.id) && (old.adminIds ?? [ME]).length <= 1) {
                      return toast(`${a.name} is the only admin of ${old.name} — they can’t move yet`);
                    }
                    if (old && isAdmin(old, a.id)) setGroupAdmin(old.id, a.id, false);
                    setAmigoGroup(a.id, g.id);
                    toast(`${a.name} added to ${g.name}`);
                  }}
                />
              );
            })}
          </RowGroup>
        ) : (
          <Text color={color.textSecondary}>All your Amigos are already in this group. Invite new ones from Find my Amigo on a Nabi.</Text>
        )}
      </Sheet>
    );
  }

  // ── Members ─────────────────────────────────────────────
  if (step === 'members') {
    return (
      <Sheet open={open} onClose={onClose} onBack={back('overview')} title="Amigos" subtitle={`You and ${plural(members.length, 'Amigo')} in ${g.name}`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
          {(() => {
            // One list: admins on top, members below. The stronger divider sits
            // between the two blocks and moves whenever someone is promoted or demoted.
            const people = [
              { id: ME, name: 'You', icon: <Avatar user={user} size={36} /> },
              ...members.map((a) => ({ id: a.id, name: a.name, icon: <AmigoAvatar amigo={a} size={36} /> })),
            ];
            const admins = people.filter((p) => isAdmin(g, p.id));
            const regular = people.filter((p) => !isAdmin(g, p.id));
            return (
              <RowGroup blockDividerOnly dividerAt={admins.length && regular.length ? admins.length : undefined}>
                {[...admins, ...regular].map((p) => (
                  <Row
                    key={p.id}
                    avatar
                    icon={p.icon}
                    label={p.name}
                    detail={isAdmin(g, p.id) ? 'Admin' : 'Member'}
                    onClick={admin ? () => (setMemberId(p.id), setStep('member')) : undefined}
                  />
                ))}
              </RowGroup>
            );
          })()}
          {admin ? (
            <Button variant="glass" icon={<Plus size={18} />} onClick={() => setStep('add')}>
              Add Amigos
            </Button>
          ) : null}
        </div>
      </Sheet>
    );
  }

  // ── Delete (admins only) ────────────────────────────────
  if (step === 'delete' && admin) {
    return (
      <Sheet open={open} onClose={onClose} onBack={back('overview')} title={`Delete ${g.name}?`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
          <Text color={color.textSecondary} style={{ marginBottom: space.sm }}>
            The group and its buzz are removed for everyone. Its Amigos stay your Amigos.
          </Text>
          <Button
            style={{ background: color.danger, color: '#3A0E0D' }}
            onClick={() => {
              deleteGroup(g.id);
              toast(`${g.name} deleted`);
              onClose();
            }}
          >
            Delete group
          </Button>
          <Button variant="text" onClick={back('overview')}>
            Keep it
          </Button>
        </div>
      </Sheet>
    );
  }

  // ── Overview ────────────────────────────────────────────
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={g.name}
      subtitle={`${plural(members.length, 'Amigo')} · ${admin ? 'You’re an admin' : adminNames.length ? `Admin${adminNames.length > 1 ? 's' : ''}: ${adminNames.join(', ')}` : 'No admin'}`}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
        <RowGroup>
          <Row
            icon={<PencilLine size={18} />}
            label="Group name"
            value={g.name}
            onClick={admin ? () => (setName(g.name), setStep('rename')) : undefined}
          />
          <Row
            icon={<Vibrate size={18} />}
            label="Unique buzz"
            detail={admin ? undefined : g.buzz ? 'Tap to play' : undefined}
            control={<BuzzGlyph pattern={g.buzz} />}
            onClick={admin ? () => (setBuzz(g.buzz), setStep('buzz')) : g.buzz ? () => playBuzz(g.buzz!) : undefined}
          />
          <Row icon={<Users size={18} />} label={admin ? 'Manage Amigos' : 'Amigos'} detail={`${plural(members.length + 1, 'person').replace('persons', 'people')} · ${plural(adminCount, 'admin')}`} onClick={() => setStep('members')} />
        </RowGroup>
        {admin ? (
          <RowGroup>
            <Row icon={<Trash2 size={18} />} label="Delete group" danger onClick={() => setStep('delete')} />
          </RowGroup>
        ) : (
          <div style={{ display: 'flex', gap: space.xs, alignItems: 'flex-start' }}>
            <Lock size={14} color={color.textMuted} style={{ marginTop: 3, flexShrink: 0 }} />
            <Text variant="caption" color={color.textMuted}>
              Only admins can change this group. {adminNames.length ? `Ask ${adminNames.join(' or ')} to make you an admin.` : ''}
            </Text>
          </div>
        )}
      </div>
    </Sheet>
  );
}
