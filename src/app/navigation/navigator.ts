import { create } from 'zustand';
import type { Route, Tab } from './routes';

type Direction = 'forward' | 'back' | 'fade';

interface NavState {
  stack: Route[];
  tab: Tab;
  direction: Direction;
  push: (r: Route) => void;
  /** Replace the current screen (no back entry) — used for one-way steps like pairing. */
  replace: (r: Route) => void;
  /** Reset to a single root screen. */
  reset: (r: Route, direction?: Direction) => void;
  back: () => void;
  /** Pop back to the tab shell, optionally selecting a tab. */
  home: (tab?: Tab) => void;
  /** Collapse a finished flow (e.g. pairing) back to the tabs, then open `r` on top. */
  finishFlow: (r: Route) => void;
  setTab: (t: Tab) => void;
}

/**
 * Tiny stack navigator. Kept framework-agnostic so it can be swapped for
 * Expo Router / React Navigation when the app moves to a native build — the
 * screens only call `push / back / replace / home`.
 */
export const useNav = create<NavState>((set, get) => ({
  stack: [{ name: 'welcome' }],
  tab: 'home',
  direction: 'fade',
  push: (r) => set((s) => ({ stack: [...s.stack, r], direction: 'forward' })),
  replace: (r) => set((s) => ({ stack: [...s.stack.slice(0, -1), r], direction: 'forward' })),
  reset: (r, direction = 'fade') => set(r.name === 'tabs' ? { stack: [r], direction, tab: 'home' } : { stack: [r], direction }),
  back: () => {
    const { stack } = get();
    if (stack.length > 1) set({ stack: stack.slice(0, -1), direction: 'back' });
  },
  home: (tab) =>
    set((s) => {
      const i = s.stack.findIndex((r) => r.name === 'tabs');
      const stack: Route[] = i >= 0 ? s.stack.slice(0, i + 1) : [{ name: 'tabs' }];
      return { stack, tab: tab ?? s.tab, direction: 'back' };
    }),
  finishFlow: (r) =>
    set((s) => {
      const i = s.stack.findIndex((x) => x.name === 'tabs');
      const base: Route[] = i >= 0 ? s.stack.slice(0, i + 1) : [{ name: 'tabs' }];
      return { stack: [...base, r], direction: 'forward' };
    }),
  setTab: (tab) => set({ tab }),
}));

export const useCurrentRoute = () => useNav((s) => s.stack[s.stack.length - 1]!);
