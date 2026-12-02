import { create } from 'zustand';
import { AnimatePresence, motion as m } from 'motion/react';
import { color, font, radius, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';

interface ToastState {
  message: string | null;
  show: (msg: string) => void;
}

let timer: ReturnType<typeof setTimeout> | undefined;

export const useToast = create<ToastState>((set) => ({
  message: null,
  show: (message) => {
    clearTimeout(timer);
    set({ message });
    timer = setTimeout(() => set({ message: null }), 2200);
  },
}));

export const toast = (msg: string) => useToast.getState().show(msg);

export function ToastHost() {
  const message = useToast((s) => s.message);
  const vp = useAppViewport();
  return (
    <div
      aria-live="polite"
      style={{ position: 'absolute', left: 0, right: 0, top: vp.insets.top + space.xs, display: 'flex', justifyContent: 'center', zIndex: 60, pointerEvents: 'none' }}
    >
      <AnimatePresence>
        {message ? (
          <m.div
            key={message}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            style={{
              padding: `${space.sm}px ${space.lg}px`,
              borderRadius: radius.pill,
              background: '#FFFFFF',
              color: color.onAccent,
              fontFamily: font.sans,
              fontWeight: 600,
              fontSize: 14,
              boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
              maxWidth: '86%',
              textAlign: 'center',
            }}
          >
            {message}
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
