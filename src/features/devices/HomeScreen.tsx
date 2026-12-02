import { BellRing } from 'lucide-react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Glass } from '@/components/ui/Glass';
import { color, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import { useApp } from '@/store/appStore';
import { formatLastSeen } from '@/lib/format';
import { AddTile, DeviceTile } from './components/DeviceTile';

function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/** "My devices, at a glance" — the hub. */
export function HomeScreen() {
  const vp = useAppViewport();
  const push = useNav((s) => s.push);
  const user = useApp((s) => s.user);
  const devices = useApp((s) => s.devices);

  const tileW = (vp.contentWidth - vp.gutter * 2 - space.sm * (vp.columns - 1)) / vp.columns;
  const connected = devices.filter((d) => d.connected).length;
  const away = devices.filter((d) => !d.connected);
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
          My devices,
          <br />
          <span style={{ fontStyle: 'italic' }}>at a glance</span>
        </Text>
        <Text color={color.textSecondary} style={{ marginTop: space.xs }}>
          {summary}
        </Text>
      </div>

      {/* One thoughtful reminder at most — never a list of alerts. */}
      {away[0] ? (
        <Glass
          tone="raised"
          onClick={() => push({ name: 'tracking', deviceId: away[0]!.id })}
          ariaLabel={`${away[0].name} may have been left behind`}
          style={{ padding: space.md, marginBottom: space.lg }}
        >
          <div style={{ display: 'flex', gap: space.sm, alignItems: 'center' }}>
            <span style={{ width: 40, height: 40, borderRadius: 20, display: 'grid', placeItems: 'center', background: color.accent, color: color.onAccent, flexShrink: 0 }}>
              <BellRing size={18} />
            </span>
            <div style={{ minWidth: 0 }}>
              <Text variant="label">Left {away[0].name.toLowerCase()} behind?</Text>
              <Text variant="caption" color={color.textMuted}>
                Last seen {formatLastSeen(away[0].lastSeenAt)} · tap to find it
              </Text>
            </div>
          </div>
        </Glass>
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
