import type { ComponentType } from 'react';
import type { Route, RouteName, RouteOf } from './routes';
import { WelcomeScreen } from '@/features/onboarding/WelcomeScreen';
import { SignInScreen } from '@/features/auth/SignInScreen';
import { RegisterScreen } from '@/features/auth/RegisterScreen';
import { AddDeviceScreen } from '@/features/devices/AddDeviceScreen';
import { SetupScreen } from '@/features/devices/SetupScreen';
import { SearchingScreen } from '@/features/devices/SearchingScreen';
import { PairedScreen } from '@/features/devices/PairedScreen';
import { TrackingScreen } from '@/features/devices/TrackingScreen';
import { UpdatesScreen } from '@/features/devices/UpdatesScreen';
import { ScanScreen } from '@/features/amigos/ScanScreen';
import { TabsShell } from '../TabsShell';

type ScreenMap = { [N in RouteName]: ComponentType<{ route: RouteOf<N> }> };

/** Route → component registry. New features register their screens here. */
export const SCREENS: ScreenMap = {
  welcome: WelcomeScreen,
  signIn: SignInScreen,
  register: RegisterScreen,
  tabs: TabsShell,
  addDevice: AddDeviceScreen,
  setup: SetupScreen,
  searching: SearchingScreen,
  paired: PairedScreen,
  tracking: TrackingScreen,
  updates: UpdatesScreen,
  scan: ScanScreen,
};

export function renderRoute(route: Route) {
  const C = SCREENS[route.name] as ComponentType<{ route: Route }>;
  return <C route={route} />;
}
