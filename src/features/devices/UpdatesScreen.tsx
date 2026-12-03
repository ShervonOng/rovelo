import { ChevronRight, CircleCheck } from 'lucide-react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Glass } from '@/components/ui/Glass';
import { TopBar } from '@/components/ui/TopBar';
import { color, space } from '@/design/tokens';
import { useNav } from '@/app/navigation/navigator';
import { useApp } from '@/store/appStore';
import { plural } from '@/lib/format';
import { PRODUCTS, firmwareOf, needsUpdate } from './catalog';
import { ProductArt } from './components/ProductArt';

/**
 * Settings → Device updates: every tracker that has new software waiting.
 * Tapping one opens its product page, where the Software update tile runs it.
 */
export function UpdatesScreen() {
  const { back, push } = useNav();
  const devices = useApp((s) => s.devices);
  const due = devices.filter(needsUpdate);

  return (
    <Screen>
      <TopBar title="Device updates" onBack={back} />
      <Text color={color.textSecondary} style={{ marginBottom: space.xl }}>
        {due.length
          ? `${plural(due.length, 'device')} ${due.length === 1 ? 'has' : 'have'} new software. Open one to update it.`
          : devices.length
            ? 'Every device has the latest software.'
            : 'Add a device to see its updates here.'}
      </Text>

      {due.length ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
          {due.map((d) => {
            const spec = PRODUCTS[d.product];
            return (
              <Glass key={d.id} onClick={() => push({ name: 'tracking', deviceId: d.id })} ariaLabel={`${d.name}: update available`} style={{ padding: space.md }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: space.md }}>
                  <span style={{ position: 'relative', flexShrink: 0 }}>
                    <ProductArt kind={d.product} size={52} />
                    {/* needs attention */}
                    <span
                      aria-hidden
                      style={{ position: 'absolute', top: -2, right: -2, width: 12, height: 12, borderRadius: 6, background: color.accent, boxShadow: '0 0 0 3px #3A0E0D' }}
                    />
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
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space.sm, paddingTop: space.xxl, textAlign: 'center' }}>
          <CircleCheck size={44} strokeWidth={1.5} color={color.success} />
          <Text variant="heading" align="center">
            You’re up to date
          </Text>
        </div>
      )}
    </Screen>
  );
}
