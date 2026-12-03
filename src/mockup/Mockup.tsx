import { useEffect, useMemo, useState } from 'react';
import { CloudDownload, RotateCcw } from 'lucide-react';
import { AppRoot } from '@/app/AppRoot';
import { ViewportProvider, computeViewport } from '@/design/viewport';
import { useApp } from '@/store/appStore';
import { useNav } from '@/app/navigation/navigator';
import { DEVICES, type DevicePreset } from './devices';
import { SystemChrome } from './SystemChrome';
import { enableSystemChromeSync } from '@/lib/systemChrome';
import { DEMO_OUTDATED_VERSION, setDemoInstalledVersion } from '@/app/release';

const BEZEL = 12;

function useWindowSize() {
  const [s, set] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const on = () => set({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return s;
}

/** On a real phone, run full-screen and read the true safe-area insets. */
function readEnvInsets() {
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  document.body.appendChild(probe);
  const cs = getComputedStyle(probe);
  const v = { top: parseFloat(cs.paddingTop) || 0, right: parseFloat(cs.paddingRight) || 0, bottom: parseFloat(cs.paddingBottom) || 0, left: parseFloat(cs.paddingLeft) || 0 };
  probe.remove();
  return v;
}

function PhoneFrame({ device, scale }: { device: DevicePreset; scale: number }) {
  const vp = useMemo(() => computeViewport(device.width, device.height, device.os, device.insets), [device]);
  const outerR = device.radius ? device.radius + BEZEL : 36;
  const se = device.cutout === 'none';
  return (
    <div
      style={{
        width: (device.width + BEZEL * 2) * scale,
        height: (device.height + BEZEL * 2 + (se ? 120 : 0)) * scale,
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: device.width + BEZEL * 2,
          height: device.height + BEZEL * 2 + (se ? 120 : 0),
          padding: `${BEZEL + (se ? 60 : 0)}px ${BEZEL}px`,
          borderRadius: outerR,
          background: device.os === 'ios' ? 'linear-gradient(145deg,#3b3533,#1b1716 40%,#2a2523)' : 'linear-gradient(145deg,#2a2a2c,#121213 45%,#202022)',
          boxShadow: '0 0 0 1.5px #4a4341, 0 40px 80px rgba(40,10,8,0.45), 0 10px 24px rgba(0,0,0,0.3)',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          position: 'relative',
        }}
      >
        {se ? (
          <div style={{ position: 'absolute', bottom: 14, left: '50%', width: 44, height: 44, marginLeft: -22, borderRadius: 22, boxShadow: 'inset 0 0 0 2px #4a4341' }} />
        ) : null}
        <div
          style={{
            position: 'relative',
            width: device.width,
            height: device.height,
            borderRadius: device.radius,
            overflow: 'hidden',
            transform: 'translateZ(0)', // contain fixed/absolute layers + backdrop filters
            isolation: 'isolate',
          }}
        >
          <ViewportProvider value={vp}>
            <AppRoot />
          </ViewportProvider>
          <SystemChrome device={device} />
        </div>
      </div>
    </div>
  );
}

export function Mockup() {
  const win = useWindowSize();
  const [deviceId, setDeviceId] = useState(() => {
    try {
      return localStorage.getItem('rovelo.mockup.device') ?? DEVICES[0]!.id;
    } catch {
      return DEVICES[0]!.id;
    }
  });
  const [restartKey, setRestartKey] = useState(0);
  const device = DEVICES.find((d) => d.id === deviceId) ?? DEVICES[0]!;

  useEffect(() => {
    try {
      localStorage.setItem('rovelo.mockup.device', deviceId);
    } catch {
      /* ignore */
    }
  }, [deviceId]);

  // Real phone: no frame, just the app.
  const isPhone = win.w < 520 && matchMedia('(pointer: coarse)').matches;
  if (isPhone) {
    enableSystemChromeSync();
    const vp = computeViewport(win.w, win.h, /android/i.test(navigator.userAgent) ? 'android' : 'ios', readEnvInsets());
    return (
      <div style={{ position: 'fixed', inset: 0, backgroundColor: 'var(--rv-edge, #3A0E0D)', transition: 'background-color 900ms ease' }}>
        <ViewportProvider value={vp}>
          <AppRoot />
        </ViewportProvider>
      </div>
    );
  }

  const toolbarH = 76;
  const se = device.cutout === 'none' ? 120 : 0;
  const scale = Math.min(1, (win.h - toolbarH - 40) / (device.height + BEZEL * 2 + se), (win.w - 40) / (device.width + BEZEL * 2));

  const restart = () => {
    useApp.persist.clearStorage();
    useApp.getState().resetDemo();
    useNav.setState({ stack: [{ name: 'welcome' }], tab: 'home', direction: 'fade' });
    setDemoInstalledVersion(null);
    setRestartKey((k) => k + 1);
  };

  // Relaunch as if an old, no-longer-supported build were installed.
  const launchOutdated = () => {
    setDemoInstalledVersion(DEMO_OUTDATED_VERSION);
    useNav.setState({ stack: [{ name: 'welcome' }], tab: 'home', direction: 'fade' });
    setRestartKey((k) => k + 1);
  };

  return (
    <div
      style={{
        minHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        background: 'radial-gradient(120% 80% at 50% 0%, #f3e6dc 0%, #e4d2c5 55%, #d6c0b1 100%)',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      <div style={{ height: toolbarH, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', maxWidth: '100%', overflowX: 'auto' }}>
        <div role="radiogroup" aria-label="Preview device" style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 999, background: 'rgba(58,14,13,0.08)' }}>
          {DEVICES.map((d) => {
            const on = d.id === device.id;
            return (
              <button
                key={d.id}
                role="radio"
                aria-checked={on}
                onClick={() => setDeviceId(d.id)}
                title={`${d.label} · ${d.width}×${d.height} · ${d.ratio}`}
                style={{
                  padding: '8px 14px',
                  borderRadius: 999,
                  whiteSpace: 'nowrap',
                  fontSize: 13,
                  fontWeight: 600,
                  background: on ? '#3A0E0D' : 'transparent',
                  color: on ? '#fff' : '#6C2D24',
                  transition: 'background 200ms ease',
                }}
              >
                {d.label}
                <span style={{ opacity: 0.6, fontWeight: 500, marginLeft: 6 }}>{d.ratio}</span>
              </button>
            );
          })}
        </div>
        <button
          onClick={launchOutdated}
          title="Relaunch with an out-of-date app version"
          aria-label="Simulate outdated app"
          style={{ height: 40, padding: '0 14px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 6, color: '#6C2D24', background: 'rgba(58,14,13,0.08)', flexShrink: 0, fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}
        >
          <CloudDownload size={16} /> Outdated app
        </button>
        <button
          onClick={restart}
          title="Restart the demo as a first-time user"
          aria-label="Restart demo"
          style={{ width: 40, height: 40, borderRadius: 20, display: 'grid', placeItems: 'center', color: '#6C2D24', background: 'rgba(58,14,13,0.08)', flexShrink: 0 }}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingBottom: 24 }}>
        <PhoneFrame key={restartKey} device={device} scale={scale} />
      </div>
    </div>
  );
}
