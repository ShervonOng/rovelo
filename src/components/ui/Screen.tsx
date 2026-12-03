import type { ReactNode } from 'react';
import { space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { Backdrop } from './Backdrop';
import { TAB_BAR_HEIGHT } from './TabBar';

interface ScreenProps {
  children: ReactNode;
  /** Pinned to the bottom thumb zone — primary actions live here (Fitts's law). */
  footer?: ReactNode;
  scroll?: boolean;
  warmth?: number;
  /** 'fill' tints the whole screen; 'glow' warms only behind the top half (keeps contrast). */
  warmStyle?: 'fill' | 'glow';
  /** Leave room for the floating tab bar. */
  withTabBar?: boolean;
  center?: boolean;
}

/**
 * Every screen sits in this: backdrop, safe-area padding derived from the
 * active device, readable max-width on unfolded / wide screens, and an
 * optional pinned footer.
 */
export function Screen({ children, footer, scroll = true, warmth = 0, warmStyle, withTabBar, center }: ScreenProps) {
  const vp = useAppViewport();
  const bottomPad = withTabBar ? TAB_BAR_HEIGHT + vp.insets.bottom + space.xl : footer ? space.md : vp.insets.bottom + space.xl;
  const column = {
    width: '100%',
    maxWidth: vp.contentWidth,
    margin: '0 auto',
    paddingLeft: vp.gutter + vp.insets.left,
    paddingRight: vp.gutter + vp.insets.right,
  } as const;

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Backdrop warmth={warmth} warmStyle={warmStyle} />
      <div
        className={scroll ? 'rv-scroll' : undefined}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          overflowY: scroll ? 'auto' : 'hidden',
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          // content softly fades out as it scrolls under the status bar
          maskImage: scroll ? `linear-gradient(to bottom, transparent ${vp.insets.top - 16}px, #000 ${vp.insets.top + 4}px)` : undefined,
          WebkitMaskImage: scroll ? `linear-gradient(to bottom, transparent ${vp.insets.top - 16}px, #000 ${vp.insets.top + 4}px)` : undefined,
        }}
      >
        <div
          style={{
            ...column,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: center ? 'center' : undefined,
            paddingTop: vp.insets.top + space.xs,
            paddingBottom: bottomPad,
          }}
        >
          {children}
        </div>
      </div>
      {footer ? (
        <div
          style={{
            ...column,
            position: 'relative',
            paddingTop: space.sm,
            paddingBottom: Math.max(vp.insets.bottom, space.md) + space.xs,
            display: 'flex',
            flexDirection: 'column',
            gap: space.xs,
          }}
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
}
