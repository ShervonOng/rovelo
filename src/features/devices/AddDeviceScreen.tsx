import { ChevronRight } from 'lucide-react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Glass } from '@/components/ui/Glass';
import { TopBar } from '@/components/ui/TopBar';
import { color, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import { PRODUCTS, PRODUCT_ORDER } from './catalog';
import { ProductArt } from './components/ProductArt';

/** "Choose a product to add to your account" — two big, unambiguous choices. */
export function AddDeviceScreen() {
  const vp = useAppViewport();
  const { back, push } = useNav();
  return (
    <Screen>
      <TopBar title="Add device" onBack={back} close />
      <Text variant="title" style={{ marginBottom: space.xs }}>
        What are you adding?
      </Text>
      <Text color={color.textSecondary} style={{ marginBottom: space.xl }}>
        Choose a product to add to your account.
      </Text>

      <div style={{ display: 'grid', gridTemplateColumns: vp.wide ? '1fr 1fr' : '1fr', gap: space.sm }}>
        {PRODUCT_ORDER.map((kind) => {
          const p = PRODUCTS[kind];
          return (
            <Glass key={kind} onClick={() => push({ name: 'setup', product: kind })} ariaLabel={`Add ${p.name}`} style={{ padding: space.md }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: space.md }}>
                <span
                  style={{
                    width: vp.compactHeight ? 76 : 92,
                    aspectRatio: '1',
                    borderRadius: 18,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'rgba(255,255,255,0.1)',
                    flexShrink: 0,
                  }}
                >
                  <ProductArt kind={kind} size={vp.compactHeight ? 62 : 74} />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <Text variant="heading">{p.name}</Text>
                  <Text variant="caption" color={color.textMuted} style={{ marginTop: 4 }}>
                    {p.blurb}
                  </Text>
                </span>
                <ChevronRight size={20} color={color.textMuted} style={{ flexShrink: 0 }} />
              </div>
            </Glass>
          );
        })}
      </div>
    </Screen>
  );
}
