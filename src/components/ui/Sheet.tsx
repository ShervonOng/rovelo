import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion as m, useDragControls } from 'motion/react';
import { color, radius, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { Text } from './Text';
import { IconButton } from './TopBar';
import { ChevronLeft, X } from 'lucide-react';

/** Overlay layer inside the phone, so sheets never escape the device frame. */
export const OverlayContext = createContext<HTMLElement | null>(null);

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** Shows a back arrow beside the title for multi-level sheets. */
  onBack?: () => void;
  /** 'tall' fills the screen up to the status bar and shows a close button — for content that deserves prominence. */
  size?: 'auto' | 'tall';
  children: ReactNode;
}

/**
 * Slide-up sheet ("Slide up → More settings" on the board). Progressive
 * disclosure keeps the main screen to ≤ 4 choices (Hick's law).
 * Drag the handle down or tap the scrim to dismiss.
 */
export function Sheet({ open, onClose, title, subtitle, onBack, size = 'auto', children }: SheetProps) {
  const tall = size === 'tall';
  const host = useContext(OverlayContext);
  const vp = useAppViewport();
  // Drag-to-dismiss starts only from the handle, so content (record pads, sliders) gets its own pointer events.
  const dragControls = useDragControls();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!host) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div key="sheet" style={{ position: 'absolute', inset: 0, pointerEvents: 'auto', zIndex: 40 }}>
          <m.div
            aria-hidden
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'absolute', inset: 0, background: color.scrim }}
          />
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 40 }}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 600) onClose();
            }}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              maxHeight: tall ? undefined : '86%',
              top: tall ? vp.insets.top + space.xs : undefined,
              display: 'flex',
              flexDirection: 'column',
              background: color.sheet,
              borderTopLeftRadius: radius.lg,
              borderTopRightRadius: radius.lg,
              boxShadow: `0 -1px 0 ${color.hairline}, 0 -20px 60px rgba(0,0,0,0.35)`,
            }}
          >
            <div onPointerDown={(e) => dragControls.start(e)} style={{ display: 'grid', placeItems: 'center', height: 28, cursor: 'grab', touchAction: 'none' }}>
              <span style={{ width: 40, height: 5, borderRadius: 3, background: color.hairlineStrong }} />
            </div>
            <div
              className="rv-scroll"
              style={{
                overflowY: 'auto',
                overflowX: 'hidden',
                width: '100%',
                maxWidth: vp.contentWidth,
                margin: '0 auto',
                padding: `0 ${vp.gutter}px ${Math.max(vp.insets.bottom, space.md) + space.md}px`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: space.sm, marginBottom: space.lg }}>
                {onBack ? (
                  <IconButton label="Back" onClick={onBack}>
                    <ChevronLeft size={22} strokeWidth={1.75} />
                  </IconButton>
                ) : null}
                <div style={{ minWidth: 0, flex: 1 }}>
                  <Text variant="title">{title}</Text>
                  {subtitle ? (
                    <Text variant="caption" color={color.textMuted} style={{ marginTop: space.xxs }}>
                      {subtitle}
                    </Text>
                  ) : null}
                </div>
                {tall ? (
                  <IconButton label="Close" onClick={onClose}>
                    <X size={20} strokeWidth={1.75} />
                  </IconButton>
                ) : null}
              </div>
              {children}
            </div>
          </m.div>
        </div>
      ) : null}
    </AnimatePresence>,
    host,
  );
}
