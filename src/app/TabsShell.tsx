import { AnimatePresence, motion as m } from 'motion/react';
import { TabBar } from '@/components/ui/TabBar';
import { HomeScreen } from '@/features/devices/HomeScreen';
import { AmigosScreen } from '@/features/amigos/AmigosScreen';
import { ProfileScreen } from '@/features/profile/ProfileScreen';
import { SettingsScreen } from '@/features/settings/SettingsScreen';
import { useNav } from './navigation/navigator';
import type { Tab } from './navigation/routes';

const TAB_SCREENS: Record<Tab, () => React.ReactElement | null> = {
  home: HomeScreen,
  amigos: AmigosScreen,
  profile: ProfileScreen,
  settings: SettingsScreen,
};

/** Bottom-tab shell: Home · Amigos · Profile · Settings. */
export function TabsShell() {
  const tab = useNav((s) => s.tab);
  const setTab = useNav((s) => s.setTab);
  const Active = TAB_SCREENS[tab];
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <AnimatePresence initial={false}>
        <m.div
          key={tab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          style={{ position: 'absolute', inset: 0 }}
        >
          <Active />
        </m.div>
      </AnimatePresence>
      <TabBar active={tab} onChange={setTab} />
    </div>
  );
}
