import { BellRing, X } from 'lucide-react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Glass } from '@/components/ui/Glass';
import { color, space, touch } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import { useApp } from '@/store/appStore';
import { formatLastSeen } from '@/lib/format';
import { AddTile, DeviceTile } from './components/DeviceTile';

function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/** "Your devices, at a glance" — the hub. */
export function HomeScreen() {
  const vp = useAppViewport();
  const push = useNav((s) => s.push);
  const user = useApp((s) => s.user);
  const devices = useApp((s) => s.devices);

  const tileW = (vp.contentWidth - vp.gutter * 2 - space.sm * (vp.columns - 1)) / vp.columns;
  const connected = devices.filter((d) => d.connected).length;
  const dismissed = useApp((s) => s.dismissedAlerts);
  const dismissAlert = useApp((s) => s.dismissAlert);
  const away = devices.filter((d) => !d.connected);
  const alertsOn = useApp((s) => s.settings.leftBehindAlerts);
  // Only trackers with their left-behind alert on (and alerts on overall) get a reminder
  const reminder = alertsOn ? away.find((d) => d.leftBehindAlert && !dismissed.includes(d.id)) : undefined;
  const summary = devices.length
    ? `${connected} connected${away.length ? ` · ${away.length} out of range` : ''}`
    : 'Add your first tracker to get started';

  return (
    <Screen withTabBar>
      <div style={{ paddingTop: vp.compactHeight ? space.xs : space.lg, marginBottom: vp.compactHeight ? space.lg : space.xl }}>
        <Text variant="micro" color={color.textMuted}>
          {greeting()}, {user?.name.split(' ')[0]}
        </Text>
        <Text variant="display" style={{ marginTop: space.xs }}>
          Your devices,
          <br />
          <span style={{ fontStyle: 'italic' }}>at a glance</span>
        </Text>
        <Text color={color.textSecondary} style={{ marginTop: space.xs }}>
          {summary}
        </Text>
      </div>

      {/* One thoughtful reminder at most — never a list of alerts. */}
      {reminder ? (
        <div style={{ position: 'relative', marginBottom: space.lg }}>
          <Glass tone="raised" onClick={() => push({ name: 'tracking', deviceId: reminder.id })} ariaLabel={`${reminder.name} may have been left behind`} style={{ padding: space.md, paddingRight: touch.min + space.xs }}>
            <div style={{ display: 'flex', gap: space.sm, alignItems: 'center' }}>
              <span style={{ width: 40, height: 40, borderRadius: 20, display: 'grid', placeItems: 'center', background: color.accent, color: color.onAccent, flexShrink: 0 }}>
                <BellRing size={18} />
              </span>
              <div style={{ minWidth: 0 }}>
                <Text variant="label">Left {reminder.name.toLowerCase()} behind?</Text>
                <Text variant="caption" color={color.textMuted}>
                  Last seen {formatLastSeen(reminder.lastSeenAt)} · tap to find it
                </Text>
              </div>
            </div>
          </Glass>
          <button
            type="button"
            aria-label="Dismiss reminder"
            onClick={() => dismissAlert(reminder.id)}
            style={{ position: 'absolute', top: '50%', right: space.xxs, transform: 'translateY(-50%)', width: touch.min, height: touch.min, display: 'grid', placeItems: 'center', borderRadius: touch.min / 2, color: color.textSecondary }}
          >
            <X size={18} />
          </button>
        </div>
      ) : null}

      {devices.length === 0 ? (
        <AddTile large onClick={() => push({ name: 'addDevice' })} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${vp.columns}, minmax(0, 1fr))`, gap: space.sm }}>
          {devices.map((d) => (
            <DeviceTile key={d.id} artSize={Math.round(tileW * 0.46)} device={d} onOpen={() => push({ name: 'tracking', deviceId: d.id })} />
          ))}
          <AddTile onClick={() => push({ name: 'addDevice' })} />
        </div>
      )}
    </Screen>
  );
}
