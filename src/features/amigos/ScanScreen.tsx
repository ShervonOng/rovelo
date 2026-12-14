import { useEffect, useRef, useState } from 'react';
import { motion as m } from 'motion/react';
import { CameraOff, X } from 'lucide-react';
import jsQR from 'jsqr';
import { Text } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { color, space } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { useSystemChromeColor } from '@/lib/systemChrome';
import { haptic } from '@/lib/haptics';
import { useNav } from '@/app/navigation/navigator';
import { useAmigoNabi, useApp } from '@/store/appStore';

const FRAME = 240;
const INVITE_PREFIX = 'rovelo://amigo/invite/';

/**
 * Scan a friend's Rovelo code with the phone camera.
 * Uses the real camera where the browser allows it and decodes QR codes live
 * (jsQR); a Rovelo invite code connects you. Where there's no camera (or the
 * page isn't allowed to use it) the viewfinder is simulated, and "Simulate a scan"
 * stands in for a friend's code.
 */
export function ScanScreen() {
  const vp = useAppViewport();
  const back = useNav((s) => s.back);
  const nabi = useAmigoNabi();
  const amigos = useApp((s) => s.amigos);
  const addAmigo = useApp((s) => s.addAmigoToDevice);
  const createDemoAmigo = useApp((s) => s.createDemoAmigo);
  useSystemChromeColor('#000000');

  const video = useRef<HTMLVideoElement>(null);
  const [camera, setCamera] = useState<'starting' | 'live' | 'unavailable'>('starting');
  const [found, setFound] = useState(false);
  const done = useRef(false);

  const connect = (from?: string) => {
    if (done.current || !nabi) return;
    done.current = true;
    setFound(true);
    haptic('success');
    const next = amigos.find((a) => !(nabi.amigoIds ?? []).includes(a.id)) ?? createDemoAmigo();
    addAmigo(nabi.id, next.id);
    setTimeout(() => {
      toast(`${from ?? next.name} — you’re now Amigos`);
      back();
    }, 650);
  };

  useEffect(() => {
    let stream: MediaStream | undefined;
    let raf = 0;
    let stopped = false;
    const canvas = document.createElement('canvas');
    const g = canvas.getContext('2d', { willReadFrequently: true });

    const scanFrame = () => {
      if (stopped) return;
      const v = video.current;
      if (v && g && v.readyState >= 2 && v.videoWidth) {
        // decode a centre crop at modest resolution — enough for a QR, light on the CPU
        const s = Math.min(v.videoWidth, v.videoHeight);
        const side = 360;
        canvas.width = side;
        canvas.height = side;
        g.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, side, side);
        const code = jsQR(g.getImageData(0, 0, side, side).data, side, side, { inversionAttempts: 'dontInvert' });
        if (code?.data.startsWith(INVITE_PREFIX)) {
          const from = new URL(code.data.replace('rovelo://', 'https://x/')).searchParams.get('from') ?? undefined;
          connect(from ?? undefined);
          return;
        }
      }
      raf = window.setTimeout(() => requestAnimationFrame(scanFrame), 160) as unknown as number;
    };

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (stopped) return stream.getTracks().forEach((t) => t.stop());
        if (video.current) {
          video.current.srcObject = stream;
          await video.current.play();
        }
        setCamera('live');
        scanFrame();
      } catch {
        setCamera('unavailable');
      }
    })();
    return () => {
      stopped = true;
      clearTimeout(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000', overflow: 'hidden', color: '#FFF4EC' }}>
      {/* camera, or a stand-in viewfinder */}
      <video ref={video} muted playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: camera === 'live' ? 1 : 0 }} />
      {camera !== 'live' ? (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(80% 60% at 50% 45%, #3b2a26 0%, #1a1210 60%, #0b0807 100%)',
          }}
        />
      ) : null}

      {/* frame: everything outside it dims */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          left: '50%',
          top: '44%',
          width: FRAME,
          height: FRAME,
          transform: 'translate(-50%, -50%)',
          borderRadius: 28,
          boxShadow: '0 0 0 2000px rgba(10,4,3,0.58)',
        }}
      >
        <Corners color={found ? '#ADF0C7' : '#FFF4EC'} />
        {!found ? (
          <m.span
            animate={{ top: [16, FRAME - 18, 16] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: ['easeInOut', 'easeInOut'] }}
            style={{ position: 'absolute', left: 18, right: 18, height: 2, borderRadius: 1, background: color.accent, boxShadow: '0 0 12px 2px rgba(235,123,85,0.7)' }}
          />
        ) : null}
        {camera === 'unavailable' && !found ? (
          <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'rgba(255,244,236,0.55)' }}>
            <CameraOff size={30} strokeWidth={1.5} />
          </span>
        ) : null}
      </div>

      {/* top */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: vp.insets.top + space.xs, padding: `0 ${vp.gutter}px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="title" color="#FFF4EC">
          Scan their code
        </Text>
        <button type="button" aria-label="Close" onClick={back} style={{ width: 44, height: 44, display: 'grid', placeItems: 'center', color: '#FFF4EC' }}>
          <X size={24} strokeWidth={1.75} />
        </button>
      </div>

      {/* bottom */}
      <div style={{ position: 'absolute', left: vp.gutter, right: vp.gutter, bottom: vp.insets.bottom + space.xl, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space.md, textAlign: 'center' }}>
        <Text color="#FFF4EC" align="center">
          {found ? 'Connected' : 'Point your camera at your friend’s Rovelo code'}
        </Text>
        <Text variant="caption" color="rgba(255,244,236,0.65)" align="center">
          {camera === 'unavailable'
            ? 'The camera isn’t available here, so this demo shows a pretend viewfinder.'
            : 'They can find it in Amigos › Add an Amigo › Show my QR code.'}
        </Text>
        <button
          type="button"
          onClick={() => connect()}
          disabled={found}
          style={{ minHeight: 44, padding: '0 18px', borderRadius: 22, fontSize: 14, fontWeight: 600, color: '#FFF4EC', background: 'rgba(255,244,236,0.12)', boxShadow: 'inset 0 0 0 1px rgba(255,244,236,0.2)' }}
        >
          Simulate a scan
        </button>
      </div>
    </div>
  );
}

function Corners({ color: c }: { color: string }) {
  const arm = 34;
  const w = 4;
  const base = { position: 'absolute' as const, width: arm, height: arm, borderColor: c, borderStyle: 'solid', transition: 'border-color 200ms' };
  return (
    <>
      <span style={{ ...base, left: 0, top: 0, borderWidth: `${w}px 0 0 ${w}px`, borderTopLeftRadius: 28 }} />
      <span style={{ ...base, right: 0, top: 0, borderWidth: `${w}px ${w}px 0 0`, borderTopRightRadius: 28 }} />
      <span style={{ ...base, left: 0, bottom: 0, borderWidth: `0 0 ${w}px ${w}px`, borderBottomLeftRadius: 28 }} />
      <span style={{ ...base, right: 0, bottom: 0, borderWidth: `0 ${w}px ${w}px 0`, borderBottomRightRadius: 28 }} />
    </>
  );
}
