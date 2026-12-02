import type { OS, SafeInsets } from '@/design/viewport';

export interface DevicePreset {
  id: string;
  label: string;
  os: OS;
  /** Logical (CSS / point) size of the screen. */
  width: number;
  height: number;
  ratio: string;
  insets: SafeInsets;
  cutout: 'island' | 'punch' | 'none';
  radius: number;
}

/** Real-world logical sizes and safe areas, covering the common aspect ratios. */
export const DEVICES: DevicePreset[] = [
  { id: 'iphone-16-pro', label: 'iPhone 16 Pro', os: 'ios', width: 402, height: 874, ratio: '19.5:9', insets: { top: 62, bottom: 34, left: 0, right: 0 }, cutout: 'island', radius: 56 },
  { id: 'iphone-16-pro-max', label: 'iPhone 16 Pro Max', os: 'ios', width: 440, height: 956, ratio: '19.5:9', insets: { top: 62, bottom: 34, left: 0, right: 0 }, cutout: 'island', radius: 60 },
  { id: 'iphone-se', label: 'iPhone SE', os: 'ios', width: 375, height: 667, ratio: '16:9', insets: { top: 20, bottom: 0, left: 0, right: 0 }, cutout: 'none', radius: 0 },
  { id: 'pixel-9', label: 'Pixel 9', os: 'android', width: 412, height: 915, ratio: '20:9', insets: { top: 44, bottom: 24, left: 0, right: 0 }, cutout: 'punch', radius: 44 },
  { id: 'galaxy-s24', label: 'Galaxy S24', os: 'android', width: 360, height: 780, ratio: '19.5:9', insets: { top: 38, bottom: 24, left: 0, right: 0 }, cutout: 'punch', radius: 40 },
  { id: 'fold-cover', label: 'Z Fold · cover', os: 'android', width: 344, height: 882, ratio: '23:9', insets: { top: 38, bottom: 24, left: 0, right: 0 }, cutout: 'punch', radius: 36 },
  { id: 'fold-open', label: 'Z Fold · open', os: 'android', width: 690, height: 841, ratio: '≈ 4:5', insets: { top: 38, bottom: 24, left: 0, right: 0 }, cutout: 'punch', radius: 28 },
];
