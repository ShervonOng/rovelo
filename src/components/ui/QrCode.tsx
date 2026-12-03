import { useMemo } from 'react';
import qrcode from 'qrcode-generator';

/** Crisp SVG QR code (error correction M), drawn as a single path. */
export function QrCode({ value, size, fg = '#3A0E0D', bg = '#FFFFFF', label }: { value: string; size: number; fg?: string; bg?: string; label: string }) {
  const { d, n } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(value);
    qr.make();
    const count = qr.getModuleCount();
    let path = '';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
      }
    }
    return { d: path, n: count };
  }, [value]);
  const quiet = 2;
  return (
    <svg role="img" aria-label={label} width={size} height={size} viewBox={`${-quiet} ${-quiet} ${n + quiet * 2} ${n + quiet * 2}`} shapeRendering="crispEdges">
      <rect x={-quiet} y={-quiet} width={n + quiet * 2} height={n + quiet * 2} fill={bg} />
      <path d={d} fill={fg} />
    </svg>
  );
}
