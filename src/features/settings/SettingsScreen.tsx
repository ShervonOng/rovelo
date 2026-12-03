import { Bell, BellRing, CircleHelp, RefreshCw, Ruler, ShieldCheck } from 'lucide-react';
import { useNav } from '@/app/navigation/navigator';
import { needsUpdate } from '@/features/devices/catalog';
import { plural } from '@/lib/format';
import { installedVersion } from '@/app/release';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Row, RowGroup, Toggle } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { color, radius, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useApp, type Settings } from '@/store/appStore';

function Segmented({ value, onChange }: { value: Settings['units']; onChange: (v: Settings['units']) => void }) {
  const opts: { v: Settings['units']; label: string }[] = [
    { v: 'metric', label: 'm' },
    { v: 'imperial', label: 'ft' },
  ];
  return (
    <div role="radiogroup" aria-label="Distance units" style={{ display: 'flex', padding: 3, borderRadius: radius.pill, background: 'rgba(255,255,255,0.12)' }}>
      {opts.map((o) => (
        <button
          key={o.v}
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          style={{
            minWidth: 48,
            height: 34,
            borderRadius: radius.pill,
            fontWeight: 700,
            fontSize: 14,
            background: value === o.v ? color.accent : 'transparent',
            color: value === o.v ? color.onAccent : color.textSecondary,
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Terracotta circle with a count — "this many need attention". */
function CountBadge({ n }: { n: number }) {
  return (
    <span
      aria-label={`${n} to update`}
      style={{ minWidth: 26, height: 26, padding: '0 8px', borderRadius: 13, display: 'grid', placeItems: 'center', background: color.accent, color: color.onAccent, fontWeight: 700, fontSize: 13, flexShrink: 0 }}
    >
      {n}
    </span>
  );
}

/** Settings grouped into chunks of ≤ 3 rows (Miller's law). */
export function SettingsScreen() {
  const vp = useAppViewport();
  const settings = useApp((s) => s.settings);
  const set = useApp((s) => s.updateSettings);
  const devices = useApp((s) => s.devices);
  const push = useNav((s) => s.push);
  const updates = devices.filter(needsUpdate).length;

  return (
    <Screen withTabBar>
      <div style={{ paddingTop: vp.compactHeight ? space.xs : space.lg, marginBottom: space.xl }}>
        <Text variant="display">Settings</Text>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.xl }}>
        <RowGroup title="Reminders">
          <Row icon={<Bell size={18} />} label="Notifications" control={<Toggle label="Notifications" on={settings.notifications} onChange={(v) => set({ notifications: v })} />} />
          <Row
            icon={<BellRing size={18} />}
            label="Left-behind alerts"
            detail="Nudges you before you walk away"
            control={<Toggle label="Left-behind alerts" on={settings.leftBehindAlerts} onChange={(v) => set({ leftBehindAlerts: v })} />}
          />
        </RowGroup>
        <RowGroup title="Experience">
          <Row icon={<Ruler size={18} />} label="Distance units" control={<Segmented value={settings.units} onChange={(v) => set({ units: v })} />} />
        </RowGroup>
        <RowGroup title="Support">
          <Row icon={<CircleHelp size={18} />} label="Help & tips" onClick={() => toast('Help centre opens here')} />
          <Row icon={<ShieldCheck size={18} />} label="Privacy" onClick={() => toast('Privacy settings open here')} />
          <Row
            icon={<RefreshCw size={18} />}
            label="Device updates"
            detail={updates ? `${plural(updates, 'device')} ${updates === 1 ? 'needs' : 'need'} updating` : devices.length ? 'All devices up to date' : 'No devices yet'}
            onClick={() => push({ name: 'updates' })}
            control={updates ? <CountBadge n={updates} /> : undefined}
          />
        </RowGroup>
        <Text variant="caption" color={color.textMuted} align="center">
          Rovelo {installedVersion()}
        </Text>
      </div>
    </Screen>
  );
}
