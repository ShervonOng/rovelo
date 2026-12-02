import type { DevicePreset } from './devices';

function Icons({ os }: { os: DevicePreset['os'] }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      {/* signal */}
      <svg width="17" height="11" viewBox="0 0 17 11" fill="#fff" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 4.5} y={8 - i * 2.6} width="3" height={3 + i * 2.6} rx="1" />
        ))}
      </svg>
      {/* wifi */}
      <svg width="15" height="11" viewBox="0 0 15 11" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <path d="M1.5 4a9 9 0 0 1 12 0" />
        <path d="M4 6.8a5.4 5.4 0 0 1 7 0" />
        <circle cx="7.5" cy="9.4" r="0.9" fill="#fff" />
      </svg>
      {/* battery */}
      {os === 'ios' ? (
        <svg width="25" height="12" viewBox="0 0 25 12" aria-hidden>
          <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" fill="none" stroke="#fff" strokeOpacity="0.4" />
          <rect x="2" y="2" width="16" height="8" rx="2" fill="#fff" />
          <rect x="22.5" y="4" width="1.6" height="4" rx="0.8" fill="#fff" fillOpacity="0.4" />
        </svg>
      ) : (
        <svg width="9" height="14" viewBox="0 0 9 14" aria-hidden>
          <rect x="0" y="1.5" width="9" height="12.5" rx="1.5" fill="#fff" />
          <rect x="2.5" y="0" width="4" height="2" rx="0.5" fill="#fff" />
        </svg>
      )}
    </span>
  );
}

/** OS status bar, camera cut-out and home indicator, drawn over the app. */
export function SystemChrome({ device }: { device: DevicePreset }) {
  const ios = device.os === 'ios';
  const barH = device.insets.top;
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 100, color: '#fff' }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: barH,
          display: 'flex',
          alignItems: device.cutout === 'island' ? 'center' : 'center',
          justifyContent: 'space-between',
          padding: ios ? (device.cutout === 'island' ? '0 34px 0 46px' : '0 8px') : '0 22px',
          fontFamily: ios ? "-apple-system, 'SF Pro Text', 'Plus Jakarta Sans', sans-serif" : "Roboto, 'Plus Jakarta Sans', sans-serif",
          fontWeight: ios ? 600 : 500,
          fontSize: ios ? 16 : 14,
        }}
      >
        <span>9:41</span>
        <Icons os={device.os} />
      </div>
      {device.cutout === 'island' ? (
        <div style={{ position: 'absolute', top: 11, left: '50%', width: 124, height: 36, marginLeft: -62, borderRadius: 20, background: '#000' }} />
      ) : device.cutout === 'punch' ? (
        <div style={{ position: 'absolute', top: barH / 2 - 6, left: '50%', width: 12, height: 12, marginLeft: -6, borderRadius: 6, background: '#000' }} />
      ) : null}
      {device.insets.bottom > 0 ? (
        <div
          style={{
            position: 'absolute',
            bottom: ios ? 8 : 9,
            left: '50%',
            width: ios ? 136 : 108,
            height: ios ? 5 : 4,
            marginLeft: ios ? -68 : -54,
            borderRadius: 3,
            background: 'rgba(255,255,255,0.85)',
          }}
        />
      ) : null}
    </div>
  );
}
