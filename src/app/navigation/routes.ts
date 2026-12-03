import type { ProductKind } from '@/features/devices/types';

/**
 * Every screen in the app is a typed route. To add a feature screen:
 *   1. add its shape to `Route`
 *   2. register its component in `screens.tsx`
 */
export type Route =
  | { name: 'welcome' }
  | { name: 'signIn' }
  | { name: 'register' }
  | { name: 'tabs' }
  | { name: 'addDevice' }
  | { name: 'setup'; product: ProductKind }
  | { name: 'searching'; product: ProductKind }
  | { name: 'paired'; deviceId: string }
  | { name: 'tracking'; deviceId: string }
  | { name: 'updates' };

export type RouteName = Route['name'];

export type Tab = 'home' | 'profile' | 'settings';

export type RouteOf<N extends RouteName> = Extract<Route, { name: N }>;
