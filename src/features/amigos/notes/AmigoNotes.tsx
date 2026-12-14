import { useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion as m } from 'motion/react';
import { ChevronDown, ChevronUp, Send, X } from 'lucide-react';
import { Text } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { color, radius, space, touch } from '@/design/tokens';
import { haptic } from '@/lib/haptics';
import { formatDistance } from '@/lib/format';
import { useApp } from '@/store/appStore';
import type { Device } from '@/features/devices/types';
import { AmigoAvatar, sentAgo } from '../AmigoSheet';
import { NEARBY_M, type Amigo, type AmigoRequest } from '../types';
import type { AmigoInvite } from '@/features/devices/types';

/**
 * Temporary notifications on the Amigos page, newest-first by urgency:
 *   1. someone asked to share with you — must be answered (no ✕)
 *   2. an Amigo is nearby — goes away when they leave
 *   3. your own invite is still pending — a reminder
 * One shows at a time; more peek out underneath. Tap "+N more" (or the peeking cards) to expand,
 * swipe the top card sideways to send it to the back.
 */
export type AmigoNote =
  | { id: string; kind: 'incoming'; request: AmigoRequest }
  | { id: string; kind: 'near'; amigo: Amigo }
  | { id: string; kind: 'outgoing'; invite: AmigoInvite };

export function useAmigoNotes(nabi: Device | undefined, dismissed: string[]): AmigoNote[] {
  const requests = useApp((s) => s.requests);
  const amigos = useApp((s) => s.amigos);
  return useMemo(() => {
    if (!nabi) return [];
    const sharing = amigos.filter((a) => (nabi.amigoIds ?? []).includes(a.id));
    const notes: AmigoNote[] = [
      ...requests.map((r) => ({ id: `in-${r.id}`, kind: 'incoming' as const, request: r })),
      ...sharing
        .filter((a) => a.distanceM <= NEARBY_M)
        .sort((a, b) => a.distanceM - b.distanceM)
        .map((a) => ({ id: `near-${a.id}`, kind: 'near' as const, amigo: a })),
      ...(nabi.invites ?? []).map((i) => ({ id: `out-${i.id}`, kind: 'outgoing' as const, invite: i })),
    ];
    return notes.filter((n) => !dismissed.includes(n.id));
  }, [nabi, requests, amigos, dismissed]);
}

const CARD_BG =
  'linear-gradient(160deg, rgba(255,255,255,0.14), rgba(255,255,255,0.06)), #4A1814';
const CARD_EDGE = 'inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px rgba(255,255,255,0.08), 0 10px 24px rgba(0,0,0,0.25)';

export function AmigoNotes({
  notes,
  onDismiss,
  onOpenAmigo,
  onOpenInvite,
}: {
  notes: AmigoNote[];
  onDismiss: (ids: string[]) => void;
  onOpenAmigo: (amigoId: string) => void;
  onOpenInvite: (inviteId: string) => void;
}) {
  const [rot, setRot] = useState(0);
  const [expanded, setExpanded] = useState(false);
  if (!notes.length) return null;
  const order = notes.map((_, i) => notes[(i + rot) % notes.length]);
  const card = (n: AmigoNote) => <NoteCard key={n.id} note={n} onDismiss={() => onDismiss([n.id])} onOpenAmigo={onOpenAmigo} onOpenInvite={onOpenInvite} />;

  if (expanded && notes.length > 1) {
    const clearable = notes.filter((n) => n.kind !== 'incoming').map((n) => n.id);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.xs }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: space.xs }}>
          <Text variant="micro" color={color.textMuted} style={{ paddingLeft: space.xxs }}>
            {notes.length} notifications
          </Text>
          <span style={{ display: 'flex', gap: space.xxs }}>
            {clearable.length ? (
              <TextButton onClick={() => (onDismiss(clearable), setExpanded(false))}>Clear all</TextButton>
            ) : null}
            <TextButton onClick={() => setExpanded(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                Show less <ChevronUp size={14} strokeWidth={2.25} />
              </span>
            </TextButton>
          </span>
        </div>
        <AnimatePresence initial={false}>
          {notes.map((n) => (
            <m.div key={n.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
              {card(n)}
            </m.div>
          ))}
        </AnimatePresence>
      </div>
    );
  }

  const top = order[0];
  const more = notes.length - 1;
  return (
    <div style={{ position: 'relative', paddingBottom: more ? 30 : 0 }}>
      {/* the cards waiting underneath — tapping them expands too */}
      {more >= 2 ? <Peek inset={16} bottom={16} alpha={0.05} onClick={() => setExpanded(true)} /> : null}
      {more >= 1 ? <Peek inset={8} bottom={more >= 2 ? 23 : 16} alpha={0.08} onClick={() => setExpanded(true)} /> : null}
      {more ? (
        // a labelled pill reads as a button; a bare number reads as a badge
        <m.button
          type="button"
          onClick={() => (haptic('light'), setExpanded(true))}
          aria-label={`Show all ${notes.length} notifications`}
          initial={{ y: -4, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          whileTap={{ scale: 0.95 }}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 0,
            x: '-50%',
            zIndex: 3,
            height: 32,
            padding: '0 12px 0 14px',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            whiteSpace: 'nowrap',
            background: '#FFF4EC',
            color: '#3A0E0D',
            fontWeight: 700,
            fontSize: 13,
            boxShadow: '0 0 0 3px #3A0E0D, 0 6px 16px rgba(0,0,0,0.3)',
          }}
        >
          +{more} more
          <ChevronDown size={16} strokeWidth={2.25} />
        </m.button>
      ) : null}
      <AnimatePresence initial={false} mode="popLayout">
        <m.div
          key={top.id}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          drag={more ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.5}
          onDragEnd={(_, info) => {
            if (Math.abs(info.offset.x) > 60) {
              haptic('light');
              setRot((r) => r + 1);
            }
          }}
          style={{ position: 'relative', zIndex: 2, touchAction: 'pan-y' }}
        >
          {card(top)}
        </m.div>
      </AnimatePresence>
    </div>
  );
}

function Peek({ inset, bottom, alpha, onClick }: { inset: number; bottom: number; alpha: number; onClick: () => void }) {
  return (
    <span
      aria-hidden
      onClick={onClick}
      style={{ position: 'absolute', left: inset, right: inset, bottom, height: 40, borderRadius: radius.md, background: `rgba(255,255,255,${alpha})`, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.07)', cursor: 'pointer' }}
    />
  );
}

function TextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} style={{ minHeight: 36, padding: '0 10px', fontSize: 13, fontWeight: 600, color: color.textSecondary }}>
      {children}
    </button>
  );
}

function NoteCard({
  note,
  onDismiss,
  onOpenAmigo,
  onOpenInvite,
}: {
  note: AmigoNote;
  onDismiss: () => void;
  onOpenAmigo: (amigoId: string) => void;
  onOpenInvite: (inviteId: string) => void;
}) {
  const units = useApp((s) => s.settings.units);
  const groups = useApp((s) => s.groups);
  const accept = useApp((s) => s.acceptRequest);
  const decline = useApp((s) => s.declineRequest);
  const shell = { borderRadius: radius.md, background: CARD_BG, boxShadow: CARD_EDGE } as const;

  if (note.kind === 'incoming') {
    const r = note.request;
    const group = groups.find((g) => g.id === r.groupId)?.name;
    return (
      <div role="group" aria-label={`${r.name} wants to share`} style={{ ...shell, padding: space.sm, display: 'flex', flexDirection: 'column', gap: space.sm }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: space.sm }}>
          <AmigoAvatar amigo={{ id: r.id, name: r.name, tint: r.tint, relation: '', distanceM: 0, place: '', sharing: false }} size={40} />
          <div style={{ minWidth: 0 }}>
            <Text variant="label">{r.name} wants to share</Text>
            <Text variant="caption" color={color.textMuted}>
              {[group ? `Asked to join ${group}` : 'Wants to be Amigos', sentAgo(r.sentAt).replace('Sent ', '')].join(' · ')}
            </Text>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: space.xs }}>
          <button
            type="button"
            onClick={() => (decline(r.id), toast(`Declined ${r.name}`))}
            style={{ height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.10)', fontWeight: 600, fontSize: 14 }}
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => (accept(r.id), haptic('success'), toast(group ? `${r.name} is now in ${group}` : `You and ${r.name} are now Amigos`))}
            style={{ height: 40, borderRadius: 20, background: color.accent, color: color.onAccent, fontWeight: 700, fontSize: 14 }}
          >
            Accept
          </button>
        </div>
      </div>
    );
  }

  const near = note.kind === 'near';
  const icon = near ? (
    <span aria-hidden style={{ position: 'relative', flexShrink: 0, width: 40, height: 40 }}>
      <m.span
        animate={{ scale: [1, 1.35], opacity: [0.6, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
        style={{ position: 'absolute', inset: -4, borderRadius: '50%', border: '1.5px solid rgba(235,123,85,0.7)' }}
      />
      <AmigoAvatar amigo={note.amigo} size={40} />
    </span>
  ) : (
    <span aria-hidden style={{ flexShrink: 0, width: 40, height: 40, borderRadius: 20, display: 'grid', placeItems: 'center', background: 'rgba(173,240,199,0.16)', color: '#ADF0C7' }}>
      <Send size={18} />
    </span>
  );
  const title = near ? `${note.amigo.name} is nearby` : `Waiting for ${note.invite.email.split('@')[0]}`;
  const sub = near ? `About ${formatDistance(note.amigo.distanceM, units)} away · tap to find them` : `${sentAgo(note.invite.sentAt)} · tap to remind`;
  return (
    <div style={{ ...shell, position: 'relative', minHeight: 72, display: 'flex', alignItems: 'center' }}>
      <button
        type="button"
        onClick={() => (near ? onOpenAmigo(note.amigo.id) : onOpenInvite(note.invite.id))}
        style={{ flex: 1, minWidth: 0, minHeight: 72, padding: `${space.sm}px ${touch.min}px ${space.sm}px ${space.sm}px`, display: 'flex', alignItems: 'center', gap: space.sm, textAlign: 'left' }}
      >
        {icon}
        <span style={{ minWidth: 0 }}>
          <Text variant="label">{title}</Text>
          <Text variant="caption" color={color.textMuted} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {sub}
          </Text>
        </span>
      </button>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onDismiss}
        style={{ position: 'absolute', right: space.xxs, top: '50%', transform: 'translateY(-50%)', width: touch.min, height: touch.min, display: 'grid', placeItems: 'center', color: color.textSecondary }}
      >
        <X size={18} />
      </button>
    </div>
  );
}
