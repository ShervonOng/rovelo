import type { Amigo, AmigoGroup, AmigoRequest } from './types';

export const SAMPLE_GROUPS: AmigoGroup[] = [
  { id: 'g-family', name: 'Family', buzz: [140, 90, 140], adminIds: ['me'] },
  // You're a member but not an admin here — shows the read-only view.
  { id: 'g-run', name: 'Running club', buzz: [380, 160, 90, 90, 90, 90, 90], adminIds: ['a2'] },
];

export const SAMPLE_AMIGOS: Amigo[] = [
  { id: 'a1', name: 'Mei Lin', relation: 'Sister', distanceM: 40, place: 'Tiong Bahru Market', sharing: true, tint: '#EB7B55', groupId: 'g-family' },
  { id: 'a2', name: 'Arjun', relation: 'Running club', distanceM: 1800, place: 'East Coast Park', sharing: true, tint: '#ADF0C7', groupId: 'g-run' },
  { id: 'a3', name: 'Dad', relation: 'Family', distanceM: 9200, place: 'Home', sharing: false, tint: '#E7E7E7', groupId: 'g-family' },
];

export const sampleRequests = (now = Date.now()): AmigoRequest[] => [
  { id: 'rq-1', name: 'Jamie Tan', tint: '#F6E1D3', groupId: 'g-family', sentAt: now - 5 * 60_000 },
];
