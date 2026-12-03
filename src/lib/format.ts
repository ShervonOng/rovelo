import type { Proximity } from '@/features/devices/types';

export function proximityOf(distanceM: number): Proximity {
  if (distanceM <= 1) return 'here';
  if (distanceM <= 5) return 'near';
  if (distanceM <= 20) return 'nearby';
  return 'far';
}

export const PROXIMITY_COPY: Record<Proximity, string> = {
  here: 'Right here with you',
  near: 'Within reach',
  nearby: 'Device is nearby',
  far: 'Device is far away',
};

/** 0 (far) → 1 (in hand). Drives ring size and the warm background shift. */
export function closeness(distanceM: number): number {
  const d = Math.max(0.3, Math.min(distanceM, 60));
  return 1 - Math.log(d / 0.3) / Math.log(60 / 0.3);
}

export function formatDistance(m: number, units: 'metric' | 'imperial' = 'metric'): string {
  if (units === 'imperial') {
    const ft = m * 3.281;
    return ft < 1000 ? `~${Math.round(ft)} ft` : `~${(m / 1609).toFixed(1)} mi`;
  }
  if (m < 1) return '< 1 m';
  if (m < 1000) return `~${Math.round(m)} m`;
  return `~${(m / 1000).toFixed(1)} km`;
}

export function formatLastSeen(ts: number, now = Date.now()): string {
  const s = Math.round((now - ts) / 1000);
  if (s < 45) return 'Just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/** "1 Amigo", "3 Amigos" */
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}
