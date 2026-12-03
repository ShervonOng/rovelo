import { useEffect } from 'react';
import { motion as m } from 'motion/react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { TopBar } from '@/components/ui/TopBar';
import { color, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import type { RouteOf } from '@/app/navigation/routes';
import { useApp } from '@/store/appStore';
import { services } from '@/services';
import { haptic } from '@/lib/haptics';
import { PRODUCTS } from './catalog';
import { ProductArt } from './components/ProductArt';
import { NabiPairingLed } from './components/NabiPairingLed';
import { ProximityRings } from './components/ProximityRings';

/** "Searching for …" — loading animation with pairing feedback. */
export function SearchingScreen({ route }: { route: RouteOf<'searching'> }) {
  const vp = useAppViewport();
  const { back, replace } = useNav();
  const addDevice = useApp((s) => s.addDevice);
  const p = PRODUCTS[route.product];
  const stage = Math.min(vp.width - vp.gutter * 2, vp.compactHeight ? 240 : 300);

  useEffect(() => {
    const ctrl = new AbortController();
    services.tracker
      .discover(route.product, ctrl.signal)
      .then((found) => {
        const device = addDevice(found);
        haptic('success');
        replace({ name: 'paired', deviceId: device.id });
      })
      .catch(() => {
        /* cancelled */
      });
    return () => ctrl.abort();
  }, [route.product, addDevice, replace]);

  return (
    <Screen
      scroll={false}
      footer={
        <Button variant="glass" onClick={back}>
          Cancel
        </Button>
      }
    >
      <TopBar title={`Pairing ${p.name}`} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: space.xl }}>
        <ProximityRings size={stage} searching>
          {route.product === 'nabi' ? (
            // Nabi holds still; its LED slowly pulses like in pairing mode
            <NabiPairingLed size={stage * 0.34} />
          ) : (
            <m.div animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.6, repeat: Infinity }}>
              <ProductArt kind={route.product} size={stage * 0.34} />
            </m.div>
          )}
        </ProximityRings>
        <div style={{ textAlign: 'center' }}>
          <Text variant="title" align="center">
            Searching
            <m.span animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.4, repeat: Infinity }}>
              …
            </m.span>
          </Text>
          <Text color={color.textSecondary} align="center" style={{ marginTop: space.xs }}>
            {p.searchingHint}
          </Text>
        </div>
      </div>
    </Screen>
  );
}
