import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { TopBar } from '@/components/ui/TopBar';
import { color, font, radius, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useNav } from '@/app/navigation/navigator';
import type { RouteOf } from '@/app/navigation/routes';
import { PRODUCTS } from './catalog';
import { NabiPressHold, QuicpinPullTab } from './components/linework/Linework';

/**
 * "Set up Quicpin / Nabi". A looping linework animation demonstrates the
 * physical step — Quicpin's tab being pulled, Nabi being pressed and held for
 * 5 s — so the user only has to watch, then tap the one primary button.
 */
/** Distance from the bottom of the top-bar title text to the bottom of the top bar (incl. its margin). */
const TITLE_TO_BAR_BOTTOM = 28;

export function SetupScreen({ route }: { route: RouteOf<'setup'> }) {
  const vp = useAppViewport();
  const { back, push } = useNav();
  const p = PRODUCTS[route.product];
  // Sized from both width and height so the art, steps and button fit without scrolling on 16:9 phones.
  const stage = Math.min(250, vp.width * 0.6, (vp.height - vp.insets.top - vp.insets.bottom) * 0.28);
  // Doubled breathing room: 112 px (64 px on short screens) above and below the art.
  const gap = (vp.height < 720 ? space.xxl : space.huge) * 2;

  return (
    <Screen footer={<Button onClick={() => push({ name: 'searching', product: route.product })}>Search for {p.name}</Button>}>
      <TopBar title={`Set up ${p.name}`} onBack={back} />

      <div
        role="img"
        aria-label={route.product === 'nabi' ? 'Animation: press and hold Nabi for 5 seconds' : 'Animation: pull the tab out of Quicpin'}
        style={{
          display: 'grid',
          placeItems: 'center',
          // Equal space above and below the art: title text → art = art → steps.
          // The top bar already adds TITLE_TO_BAR_BOTTOM below the title text, so subtract it.
          paddingTop: Math.max(0, gap - TITLE_TO_BAR_BOTTOM),
          paddingBottom: gap,
        }}
      >
        {route.product === 'nabi' ? <NabiPressHold size={stage} /> : <QuicpinPullTab size={stage * 0.92} />}
      </div>

      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: space.sm }}>
        {p.setupSteps.map((s, i) => (
          <li key={s} style={{ display: 'flex', alignItems: 'center', gap: space.sm }}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: radius.pill,
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                fontFamily: font.serif,
                fontStyle: 'italic',
                fontSize: 16,
                background: 'rgba(255,255,255,0.12)',
                boxShadow: `inset 0 0 0 1px ${color.hairline}`,
              }}
            >
              {i + 1}
            </span>
            <Text color={color.textSecondary}>{s}</Text>
          </li>
        ))}
      </ol>
    </Screen>
  );
}
