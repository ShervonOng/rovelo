import { Home, Settings2, UserRound, Users } from 'lucide-react';
import type { ComponentType } from 'react';
import { motion as m } from 'motion/react';
import { color, font, radius, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import type { Tab } from '@/app/navigation/routes';
import { haptic } from '@/lib/haptics';

export const TAB_BAR_HEIGHT = 64;
/** Space between the selected pill's edges and its icon/label — the same on every tab. */
const PILL_PAD_X = 20;

const TABS: { key: Tab; label: string; Icon: ComponentType<{ size?: number; strokeWidth?: number }> }[] = [
  { key: 'home', label: 'Home', Icon: Home },
  { key: 'amigos', label: 'Amigos', Icon: Users },
  { key: 'profile', label: 'Profile', Icon: UserRound },
  { key: 'settings', label: 'Settings', Icon: Settings2 },
];

/** Four destinations: Home · Amigos · Profile · Settings. Floating glass bar in the thumb zone. */
export function TabBar({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  const vp = useAppViewport();
  return (
    <nav
      aria-label="Main"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: Math.max(vp.insets.bottom, space.sm),
        display: 'flex',
        justifyContent: 'center',
        padding: `0 ${vp.gutter}px`,
        zIndex: 20,
        pointerEvents: 'none',
      }}
    >
      <div
        role="tablist"
        style={{
          pointerEvents: 'auto',
          display: 'flex',
          gap: space.xxs,
          padding: 6,
          height: TAB_BAR_HEIGHT,
          width: '100%',
          maxWidth: 360,
          borderRadius: radius.pill,
          background: 'rgba(42,9,8,0.62)',
          boxShadow: `inset 0 0 0 1px ${color.hairline}, 0 12px 32px rgba(0,0,0,0.28)`,
          backdropFilter: 'blur(22px) saturate(140%)',
          WebkitBackdropFilter: 'blur(22px) saturate(140%)',
        }}
      >
        {TABS.map(({ key, label, Icon }) => {
          const on = key === active;
          return (
            <m.button
              key={key}
              layout
              transition={{ layout: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } }}
              role="tab"
              aria-selected={on}
              onClick={() => {
                if (!on) haptic('light');
                onChange(key);
              }}
              style={{
                // Selected pill hugs its label with the same padding on every tab;
                // the icon-only tabs share whatever space is left.
                flex: on ? '0 0 auto' : '1 1 0',
                padding: on ? `0 ${PILL_PAD_X}px` : 0,
                minWidth: 48,
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                borderRadius: radius.pill,
                background: on ? color.accent : 'transparent',
                color: on ? color.onAccent : color.textSecondary,
                fontFamily: font.sans,
                fontWeight: 700,
                fontSize: 14,
                transition: 'background 220ms ease, color 220ms ease',
              }}
            >
              <Icon size={20} strokeWidth={on ? 2 : 1.6} />
              {on ? label : <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{label}</span>}
            </m.button>
          );
        })}
      </div>
    </nav>
  );
}
