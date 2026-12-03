import { useEffect, useRef, useState, type ComponentType } from 'react';
import { AnimatePresence, motion as m } from 'motion/react';
import { ChevronUp, CircleCheck, Hand, MapPin, MapPinOff, Navigation, RefreshCw, Share2, Users, Volume2, VolumeX } from 'lucide-react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Glass } from '@/components/ui/Glass';
import { TopBar } from '@/components/ui/TopBar';
import { StatusPill } from '@/components/ui/Pill';
import { Battery } from '@/components/ui/Battery';
import { toast } from '@/components/ui/Toast';
import { color, space, touch } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import type { RouteOf } from '@/app/navigation/routes';
import { useApp, useDevice } from '@/store/appStore';
import { services } from '@/services';
import { haptic } from '@/lib/haptics';
import { closeness, formatDistance, formatLastSeen, PROXIMITY_COPY, proximityOf } from '@/lib/format';
import { AmigoSheet } from '@/features/amigos/AmigoSheet';
import { ACTION_LABEL, PRODUCTS, needsUpdate } from './catalog';
import { ProductArt } from './components/ProductArt';
import { ProximityRings } from './components/ProximityRings';
import { ShareSheet } from './sheets/ShareSheet';
import { GesturesSheet } from './sheets/GesturesSheet';
import { MoreSettingsSheet } from './sheets/MoreSettingsSheet';
import { LostSheet } from './sheets/LostSheet';
import { DeviceUpdateSheet } from './sheets/DeviceUpdateSheet';
import type { DeviceAction } from './types';

type SheetKey = 'share' | 'amigo' | 'gestures' | 'lost' | 'update' | 'more' | null;

const ICONS: Record<DeviceAction, ComponentType<{ size?: number; strokeWidth?: number }>> = {
  directions: Navigation,
  share: Share2,
  sound: Volume2,
  amigo: Users,
  gestures: Hand,
  lost: MapPinOff,
  update: RefreshCw,
};

/**
 * Live tracking — the ring grows as you get closer and the whole screen warms
 * from burgundy to terracotta. Actions sit in a 2-column grid; the rest is behind
 * "More settings" (slide up).
 */
export function TrackingScreen({ route }: { route: RouteOf<'tracking'> }) {
  const vp = useAppViewport();
  const { back, home } = useNav();
  const device = useDevice(route.deviceId);
  const update = useApp((s) => s.updateDevice);
  const units = useApp((s) => s.settings.units);

  const [sheet, setSheet] = useState<SheetKey>(null);
  const [approaching, setApproaching] = useState(false);
  const [sound, setSound] = useState(false);
  const foundRef = useRef(false);

  // Live readings from the tracker service.
  useEffect(() => {
    if (!device) return;
    const off = services.tracker.watch(
      device.id,
      { distanceM: device.distanceM, connected: device.connected, batteryPct: device.batteryPct },
      (r) => {
        const connected = device.connected || (approaching && r.distanceM < 60);
        update(device.id, { distanceM: r.distanceM, connected, ...(connected ? { lastSeenAt: Date.now() } : {}) });
        if (approaching && r.distanceM <= 0.6 && !foundRef.current) {
          foundRef.current = true;
          setApproaching(false);
          haptic('success');
          toast(`Found it — ${device.name} is right here`);
        }
      },
      { approaching },
    );
    return off;
    // re-subscribe only when the walking mode or connection flips
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [device?.id, device?.connected, approaching]);

  // Sound auto-stops after 8 s, like a real tracker chime.
  useEffect(() => {
    if (!sound) return;
    const t = setTimeout(() => setSound(false), 8000);
    return () => clearTimeout(t);
  }, [sound]);

  if (!device) return null;

  const spec = PRODUCTS[device.product];
  const updateDue = needsUpdate(device);
  const near = device.connected ? closeness(device.distanceM) : 0.05;
  const prox = proximityOf(device.distanceM);
  const stage = Math.max(170, Math.min(vp.width - vp.gutter * 2, vp.height * (vp.compactHeight ? 0.24 : 0.3), 340));

  const run = (a: DeviceAction) => {
    switch (a) {
      case 'directions':
        foundRef.current = false;
        setApproaching((v) => !v);
        if (!approaching) toast('Walking you there');
        break;
      case 'sound':
        setSound((v) => !v);
        void services.tracker.playSound(device.id, !sound);
        break;
      case 'share':
        setSheet('share');
        break;
      case 'amigo':
        setSheet('amigo');
        break;
      case 'update':
        setSheet('update');
        break;
      case 'lost':
        setSheet('lost');
        break;
      case 'gestures':
        setSheet('gestures');
        break;
    }
  };

  const actionLabel = (a: DeviceAction) => {
    if (a === 'directions' && approaching) return 'Stop directions';
    if (a === 'sound' && sound) return 'Stop sound';
    if (a === 'share' && device.sharing) return 'Sharing on';
    if (a === 'lost' && device.lost) return 'Lost mode on';
    return ACTION_LABEL[a];
  };

  return (
    <Screen
      warmth={near * 0.9}
      footer={
        <m.button
          type="button"
          aria-label="More settings"
          onClick={() => setSheet('more')}
          onPanEnd={(_, info) => {
            if (info.offset.y < -24) setSheet('more');
          }}
          style={{ minHeight: touch.min, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, touchAction: 'none' }}
        >
          <ChevronUp size={18} color={color.textSecondary} />
          <Text variant="caption" as="span" color={color.textSecondary}>
            Slide up for more settings
          </Text>
        </m.button>
      }
    >
      <TopBar onBack={back} title={spec.name} />

      {/* Proximity stage */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space.sm }}>
        <Text variant="label" color={color.textSecondary} align="center">
          {device.connected ? PROXIMITY_COPY[prox] : `Out of range · last seen ${formatLastSeen(device.lastSeenAt)}`}
        </Text>
        <ProximityRings size={stage} closeness={near}>
          <div style={{ position: 'relative', opacity: device.connected ? 1 : 0.55 }}>
            <AnimatePresence>
              {sound
                ? [0, 1].map((i) => (
                    <m.span
                      key={i}
                      aria-hidden
                      initial={{ scale: 0.6, opacity: 0.9 }}
                      animate={{ scale: 1.9, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.2, delay: i * 0.6, repeat: Infinity }}
                      style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${color.success}` }}
                    />
                  ))
                : null}
            </AnimatePresence>
            <m.div animate={sound ? { rotate: [-8, 8, -8] } : { rotate: 0 }} transition={sound ? { duration: 0.25, repeat: Infinity } : undefined}>
              <ProductArt kind={device.product} size={stage * 0.38} />
            </m.div>
          </div>
        </ProximityRings>
      </div>

      {/* Device card — 5 facts max, grouped */}
      <Glass tone="raised" style={{ padding: space.md, marginTop: space.md }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: space.sm }}>
          <div style={{ minWidth: 0 }}>
            <Text variant="caption" color={color.textMuted}>
              Device ID {device.code}
            </Text>
            <Text variant="title" style={{ marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {device.name}
            </Text>
            {device.place ? (
              <Text variant="caption" color={color.textMuted} style={{ marginTop: space.xxs, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {device.place}
              </Text>
            ) : null}
          </div>
          <StatusPill connected={device.connected} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: space.xl, gap: space.sm }}>
          <div>
            <Text variant="micro" color={color.textMuted}>
              Distance
            </Text>
            <Text variant="heading" style={{ fontVariantNumeric: 'tabular-nums', marginTop: 2 }}>
              {device.connected ? formatDistance(device.distanceM, units) : '—'}
            </Text>
          </div>
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
            <Battery pct={device.batteryPct} />
            <Text variant="caption" color={color.textMuted}>
              Last seen {formatLastSeen(device.lastSeenAt)}
            </Text>
          </div>
        </div>
      </Glass>

      {/* Actions — the board's 2×2 grid */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${spec.actions.length > 2 && vp.wide ? 3 : 2}, minmax(0, 1fr))`, gap: space.sm, marginTop: space.sm }}>
        {spec.actions.map((a) => {
          const Icon = a === 'update' && !updateDue ? CircleCheck : a === 'sound' && sound ? VolumeX : ICONS[a];
          const active = (a === 'directions' && approaching) || (a === 'sound' && sound) || (a === 'share' && device.sharing) || (a === 'lost' && !!device.lost);
          return (
            <Glass
              key={a}
              onClick={() => run(a)}
              ariaLabel={actionLabel(a)}
              style={{
                padding: vp.compactHeight ? space.sm : space.md,
                minHeight: vp.compactHeight ? 72 : 92,
                background: active ? 'rgba(255,255,255,0.9)' : undefined,
                color: active ? color.onAccent : color.text,
              }}
            >
              {a === 'update' && updateDue ? (
                // needs attention
                <span
                  aria-hidden
                  style={{ position: 'absolute', top: space.sm, right: space.sm, width: 10, height: 10, borderRadius: 5, background: color.accent, boxShadow: '0 0 0 3px rgba(255,248,242,0.9)' }}
                />
              ) : null}
              <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm, height: '100%' }}>
                <Icon size={22} strokeWidth={1.7} />
                <Text variant="label" color={active ? color.onAccent : color.text}>
                  {actionLabel(a)}
                </Text>
                {a === 'update' ? (
                  <Text variant="caption" color={updateDue ? color.accent : color.textMuted} style={{ marginTop: -space.xs }}>
                    {updateDue ? 'Update available' : 'You’re up to date'}
                  </Text>
                ) : null}
              </div>
            </Glass>
          );
        })}
      </div>

      {!device.connected && !approaching ? (
        <Glass style={{ padding: space.md, marginTop: space.sm }}>
          <div style={{ display: 'flex', gap: space.sm, alignItems: 'center' }}>
            <MapPin size={18} />
            <Text variant="caption" color={color.textSecondary}>
              Rovelo will tell you the moment it’s back in range.
            </Text>
          </div>
        </Glass>
      ) : null}

      <ShareSheet device={device} open={sheet === 'share'} onClose={() => setSheet(null)} />
      <AmigoSheet device={device} open={sheet === 'amigo'} onClose={() => setSheet(null)} />
      {device.gestures ? <GesturesSheet device={device} open={sheet === 'gestures'} onClose={() => setSheet(null)} /> : null}
      <DeviceUpdateSheet device={device} open={sheet === 'update'} onClose={() => setSheet(null)} />
      <LostSheet device={device} open={sheet === 'lost'} onClose={() => setSheet(null)} />
      <MoreSettingsSheet device={device} open={sheet === 'more'} onClose={() => setSheet(null)} onRemoved={() => home('home')} />
    </Screen>
  );
}
