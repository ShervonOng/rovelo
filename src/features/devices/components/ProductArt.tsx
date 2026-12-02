import type { CSSProperties } from 'react';
import nabiImg from '@/assets/products/nabi.webp';
import quicpinImg from '@/assets/products/quicpin.webp';
import type { ProductKind } from '../types';

/**
 * Product renders (from the industrial-design team), background removed.
 * Images are fitted inside a `size × size` box so every product sits on the
 * same grid regardless of its proportions. To update a product's look, replace
 * its file in `src/assets/products/` (`tools/prep_products.py` crops new renders).
 */
const IMAGES: Record<ProductKind, { src: string; alt: string }> = {
  nabi: { src: nabiImg, alt: 'Nabi' },
  quicpin: { src: quicpinImg, alt: 'Quicpin' },
};

export function ProductArt({ kind, size = 72, style, shadow = true }: { kind: ProductKind; size?: number; style?: CSSProperties; shadow?: boolean }) {
  const img = IMAGES[kind];
  return (
    <img
      src={img.src}
      alt=""
      aria-hidden
      draggable={false}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        display: 'block',
        userSelect: 'none',
        filter: shadow ? `drop-shadow(0 ${Math.round(size * 0.08)}px ${Math.round(size * 0.1)}px rgba(20,4,4,0.45))` : undefined,
        ...style,
      }}
    />
  );
}
