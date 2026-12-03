import { useEffect, useState } from 'react';
import { AnimatePresence, motion as m } from 'motion/react';
import { Backdrop } from '@/components/ui/Backdrop';
import { Wordmark } from '@/components/ui/Wordmark';
import { OverlayContext } from '@/components/ui/Sheet';
import { ToastHost } from '@/components/ui/Toast';
import { useApp } from '@/store/appStore';
import { useNav } from './navigation/navigator';
import { renderRoute } from './navigation/screens';
import { installedVersion, setDemoInstalledVersion } from './release';
import { services } from '@/services';
import type { VersionPolicy } from '@/services/appConfig/AppConfigService';
import { isBelow } from '@/lib/version';
import { UpdateGate } from '@/features/update/UpdateGate';

const slide = {
  enter: (dir: string) => ({ x: dir === 'forward' ? '100%' : dir === 'back' ? '-28%' : 0, opacity: dir === 'fade' ? 0 : 1 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: string) => ({ x: dir === 'forward' ? '-28%' : dir === 'back' ? '100%' : 0, opacity: dir === 'fade' ? 0 : 1 }),
};

/** The app itself — everything inside the phone screen. */
export function AppRoot() {
  const [booted, setBooted] = useState(false);
  /** Set when the installed version is below the server's minimum — blocks the app. */
  const [blocked, setBlocked] = useState<{ installed: string; policy: VersionPolicy } | null>(null);
  const [launch, setLaunch] = useState(0);
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const stack = useNav((s) => s.stack);
  const direction = useNav((s) => s.direction);
  const reset = useNav((s) => s.reset);
  const route = stack[stack.length - 1]!;

  // Splash + version check → blocked (update required), or
  // returning user straight home, first-timers to Welcome.
  useEffect(() => {
    let cancelled = false;
    setBooted(false);
    const splash = new Promise((r) => setTimeout(r, 1400));
    const check = services.appConfig.getVersionPolicy().catch(() => null); // offline → don't lock people out
    Promise.all([splash, check]).then(([, policy]) => {
      if (cancelled) return;
      const installed = installedVersion();
      if (policy && isBelow(installed, policy.minimumVersion)) {
        setBlocked({ installed, policy });
        return;
      }
      setBlocked(null);
      reset(useApp.getState().user ? { name: 'tabs' } : { name: 'welcome' });
      setBooted(true);
    });
    return () => {
      cancelled = true;
    };
  }, [reset, launch]);

  // "Open" from the store: the new build is installed → launch again.
  const relaunch = () => {
    setDemoInstalledVersion(null);
    setBlocked(null);
    setLaunch((n) => n + 1);
  };

  return (
    <OverlayContext.Provider value={overlay}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: 'var(--rv-edge, #3A0E0D)', transition: 'background-color 900ms ease', color: '#fff' }}>
        <AnimatePresence initial={false} custom={direction}>
          {booted ? (
            <m.div
              key={`${stack.length}-${route.name}`}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'tween', ease: [0.22, 1, 0.36, 1], duration: 0.42 }}
              style={{ position: 'absolute', inset: 0, boxShadow: direction !== 'fade' ? '-20px 0 40px rgba(0,0,0,0.25)' : undefined }}
            >
              {renderRoute(route)}
            </m.div>
          ) : blocked ? (
            <m.div key="update" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} style={{ position: 'absolute', inset: 0 }}>
              <UpdateGate installed={blocked.installed} policy={blocked.policy} onUpdated={relaunch} />
            </m.div>
          ) : (
            <m.div key="splash" exit={{ opacity: 0 }} transition={{ duration: 0.5 }} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
              <Backdrop intensity={1.3} />
              <m.div initial={{ opacity: 0, filter: 'blur(12px)', scale: 1.08 }} animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} style={{ position: 'relative' }}>
                <Wordmark size={48} />
              </m.div>
            </m.div>
          )}
        </AnimatePresence>
        <div ref={setOverlay} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 50 }} />
        <ToastHost />
      </div>
    </OverlayContext.Provider>
  );
}
