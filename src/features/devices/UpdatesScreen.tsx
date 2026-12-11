import { ChevronRight, CircleCheck, RefreshCw } from 'lucide-react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Glass } from '@/components/ui/Glass';
import { TopBar } from '@/components/ui/TopBar';
import { Row, RowGroup, Toggle } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { color, space } from '@/design/tokens';
import { useNav } from '@/app/navigation/navigator';
import { useApp } from '@/store/appStore';
import { plural } from '@/lib/format';
import { PRODUCTS, firmwareOf, needsUpdate } from './catalog';
import { ProductArt } from './components/ProductArt';

/**
 * Settings → Device updates.
 *  · Auto-update on: devices update themselves — nothing to list.
 *  · Auto-update off: every tracker with new firmware waiting; tapping one
 *    opens its product page straight onto Firmware version.
 */
export function UpdatesScreen() {
  const { back, push } = useNav();
  const devices = useApp((s) => s.devices);
  const auto = useApp((s) => s.settings.autoUpdate);
  const setAuto = useApp((s) => s.setAutoUpdate);
  const due = devices.filter(needsUpdate);

  return (
    <Screen>
      <TopBar title="Device updates" onBack={back} />

      <RowGroup>
        <Row
          icon={<RefreshCw size={18} />}
          label="Auto-update devices"
          detail="Install new firmware when a device is in range"
          control={
            <Toggle
              label="Auto-update devices"
              on={auto}
              onChange={(v) => {
                setAuto(v);
                if (v && due.some((d) => d.connected)) toast('Updating your devices');
              }}
            />
          }
        />
      </RowGroup>

      <div style={{ marginTop: space.xl }}>
        {auto ? (
          <Empty title="Updates are automatic" body="Your devices install new firmware on their own whenever they’re near your phone." />
        ) : due.length ? (
          <>
            <Text color={color.textSecondary} style={{ marginBottom: space.md }}>
              {`${plural(due.length, 'device')} ${due.length === 1 ? 'has' : 'have'} new firmware. Open one to update it.`}
            </Text>
            <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
              {due.map((d) => {
                const spec = PRODUCTS[d.product];
                return (
                  <Glass key={d.id} onClick={() => push({ name: 'tracking', deviceId: d.id, open: 'firmware' })} ariaLabel={`${d.name}: update available`} style={{ padding: space.md }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: space.md }}>
                      <span style={{ position: 'relative', flexShrink: 0 }}>
                        <ProductArt kind={d.product} size={52} />
                        {/* needs attention */}
                        <span aria-hidden style={{ position: 'absolute', top: -2, right: -2, width: 12, height: 12, borderRadius: 6, background: color.accent, boxShadow: '0 0 0 3px #3A0E0D' }} />
                      </span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <Text variant="label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {d.name}
                        </Text>
                        <Text variant="caption" color={color.textMuted} style={{ marginTop: 2 }}>
                          {spec.name} · {firmwareOf(d)} → {spec.firmware.latest}
                          {d.connected ? '' : ' · out of range'}
                        </Text>
                      </span>
                      <ChevronRight size={20} color={color.textMuted} style={{ flexShrink: 0 }} />
                    </div>
                  </Glass>
                );
              })}
            </div>
          </>
        ) : (
          <Empty title="You’re up to date" body={devices.length ? 'Every device has the latest firmware.' : 'Add a device to see its updates here.'} />
        )}
      </div>
    </Screen>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space.sm, paddingTop: space.xl, textAlign: 'center' }}>
      <CircleCheck size={44} strokeWidth={1.5} color={color.success} />
      <Text variant="heading" align="center">
        {title}
      </Text>
      <Text variant="caption" color={color.textMuted} align="center">
        {body}
      </Text>
    </div>
  );
}
