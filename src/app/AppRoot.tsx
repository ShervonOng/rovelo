import { useEffect, useState } from 'react';
import { AnimatePresence, motion as m } from 'motion/react';
import { Backdrop } from '@/components/ui/Backdrop';
import { Wordmark } from '@/components/ui/Wordmark';
import { OverlayContext } from '@/components/ui/Sheet';
import { ToastHost } from '@/components/ui/Toast';
import { useApp } from '@/store/appStore';
import { useNav } from './navigation/navigator';
import { renderRoute } from './navigation/screens';

const slide = {
  enter: (dir: string) => ({ x: dir === 'forward' ? '100%' : dir === 'back' ? '-28%' : 0, opacity: dir === 'fade' ? 0 : 1 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: string) => ({ x: dir === 'forward' ? '-28%' : dir === 'back' ? '100%' : 0, opacity: dir === 'fade' ? 0 : 1 }),
};

/** The app itself — everything inside the phone screen. */
export function AppRoot() {
  const [booted, setBooted] = useState(false);
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const stack = useNav((s) => s.stack);
  const direction = useNav((s) => s.direction);
  const reset = useNav((s) => s.reset);
  const route = stack[stack.length - 1]!;

  // Splash → returning user goes straight home, first-timers see Welcome.
  useEffect(() => {
    const t = setTimeout(() => {
      reset(useApp.getState().user ? { name: 'tabs' } : { name: 'welcome' });
      setBooted(true);
    }, 1400);
    return () => clearTimeout(t);
  }, [reset]);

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
