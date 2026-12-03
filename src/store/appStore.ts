import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { safeStorage } from './storage';
import type { Device, GestureMap, LostMode, ProductKind } from '@/features/devices/types';
import { PRODUCTS, defaultGestures } from '@/features/devices/catalog';
import { ME, type Amigo, type AmigoGroup } from '@/features/amigos/types';
import { SAMPLE_AMIGOS, SAMPLE_GROUPS } from '@/features/amigos/sample';

export interface User {
  name: string;
  email: string;
  /** Small data-URL avatar (downscaled before saving). Initials show when absent. */
  photo?: string;
}

export interface Settings {
  notifications: boolean;
  leftBehindAlerts: boolean;
  haptics: boolean;
  units: 'metric' | 'imperial';
}

interface AppState {
  user: User | null;
  devices: Device[];
  amigos: Amigo[];
  groups: AmigoGroup[];
  settings: Settings;

  // session
  signIn: (user: User, opts?: { returning?: boolean }) => void;
  signOut: () => void;
  updateUser: (patch: Partial<User>) => void;

  // devices
  addDevice: (input: { product: ProductKind; code: string; batteryPct: number; distanceM: number }) => Device;
  updateDevice: (id: string, patch: Partial<Device>) => void;
  setGestures: (id: string, g: GestureMap) => void;
  sendInvite: (deviceId: string, email: string, groupId?: string) => void;
  /** Creates a group (or returns the existing one with that name) and returns its id. */
  createGroup: (name: string, buzz?: number[]) => string;
  renameGroup: (groupId: string, name: string) => void;
  setGroupBuzz: (groupId: string, buzz?: number[]) => void;
  setGroupAdmin: (groupId: string, memberId: string, admin: boolean) => void;
  /** Removes the group; its Amigos stay as individual Amigos. */
  deleteGroup: (groupId: string) => void;
  setAmigoGroup: (amigoId: string, groupId?: string) => void;
  cancelInvite: (deviceId: string, inviteId: string) => void;
  addAmigoToDevice: (deviceId: string, amigoId: string) => void;
  setLost: (deviceId: string, lost: LostMode | null) => void;
  /** Install the latest tracker software on a device. */
  updateFirmware: (deviceId: string) => void;

  /** Left-behind reminders the user closed (tracker ids); cleared when the tracker is back in range. */
  dismissedAlerts: string[];
  dismissAlert: (deviceId: string) => void;

  // software update (simulated)
  appVersion: string;
  availableVersion: string | null;
  installUpdate: () => void;
  resetDemo: () => void;
  removeDevice: (id: string) => void;

  // amigos
  toggleAmigoSharing: (id: string) => void;

  // settings
  updateSettings: (patch: Partial<Settings>) => void;
}

const minutesAgo = (m: number) => Date.now() - m * 60_000;

/** Mockup only: a random street-level location, "Street, Singapore". Real builds reverse-geocode the last fix. */
const STREETS = [
  'Kallang Ave', 'Tiong Bahru Rd', 'Orchard Rd', 'Jurong Gateway Rd', 'Tampines Ave 4', 'Holland Rd', 'Bukit Timah Rd',
  'Serangoon Rd', 'Marina Blvd', 'Ang Mo Kio Ave 3', 'East Coast Rd', 'Punggol Way', 'Bras Basah Rd', 'Commonwealth Ave',
];
const randomPlace = () => `${STREETS[Math.floor(Math.random() * STREETS.length)]}, Singapore`;

/** Devices for a returning user, so the "re-entry" path shows a lived-in home. */
function sampleDevices(): Device[] {
  return [
    {
      id: 'd-4509',
      code: '4509',
      product: 'nabi',
      name: 'House keys',
      connected: true,
      distanceM: 12,
      batteryPct: 100,
      lastSeenAt: minutesAgo(0),
      leftBehindAlert: true,
      sharing: false,
      gestures: defaultGestures(),
      place: randomPlace(),
      amigoIds: ['a1', 'a2'],
      invites: [{ id: 'inv-1', email: 'sam.lee@gmail.com', sentAt: minutesAgo(60 * 26), groupId: 'g-run' }],
      addedAt: minutesAgo(60 * 24 * 30),
    },
    {
      id: 'd-2184',
      place: randomPlace(),
      code: '2184',
      product: 'quicpin',
      name: 'Passport',
      connected: true,
      distanceM: 3,
      batteryPct: 86,
      lastSeenAt: minutesAgo(2),
      leftBehindAlert: true,
      sharing: false,
      addedAt: minutesAgo(60 * 24 * 12),
    },
    {
      id: 'd-7731',
      firmware: PRODUCTS.quicpin.firmware.latest,
      place: randomPlace(),
      code: '7731',
      product: 'quicpin',
      name: 'Camera bag',
      connected: false,
      distanceM: 240,
      batteryPct: 41,
      lastSeenAt: minutesAgo(95),
      leftBehindAlert: true,
      sharing: false,
      addedAt: minutesAgo(60 * 24 * 4),
    },
  ];
}

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      devices: [],
      amigos: SAMPLE_AMIGOS,
      groups: [],
      settings: { notifications: true, leftBehindAlerts: true, haptics: true, units: 'metric' },

      signIn: (user, opts) =>
        set({
          user,
          devices: opts?.returning ? sampleDevices() : [],
          // new accounts start with no groups; amigos lose sample groups so the first group is created by the user
          amigos: opts?.returning ? SAMPLE_AMIGOS : SAMPLE_AMIGOS.map((a) => ({ ...a, groupId: undefined })),
          groups: opts?.returning ? SAMPLE_GROUPS : [],
        }),
      signOut: () => set({ user: null, devices: [] }),
      updateUser: (patch) => set((s) => (s.user ? { user: { ...s.user, ...patch } } : {})),

      addDevice: ({ product, code, batteryPct, distanceM }) => {
        const spec = PRODUCTS[product];
        const sameKind = get().devices.filter((d) => d.product === product).length;
        const device: Device = {
          id: `d-${code}-${Date.now().toString(36)}`,
          code,
          product,
          name: sameKind ? `${spec.name} ${sameKind + 1}` : spec.name,
          connected: true,
          distanceM,
          batteryPct,
          lastSeenAt: Date.now(),
          leftBehindAlert: true,
          sharing: false,
          gestures: product === 'nabi' ? defaultGestures() : undefined,
          place: randomPlace(), // mock: stands in for the phone's rough location at pairing
          addedAt: Date.now(),
        };
        set((s) => ({ devices: [...s.devices, device] }));
        return device;
      },
      updateDevice: (id, patch) =>
        set((s) => ({
          devices: s.devices.map((d) => (d.id === id ? { ...d, ...patch } : d)),
          // back in range, or its alert switched back on → its reminder can show again
          dismissedAlerts: patch.connected || patch.leftBehindAlert ? s.dismissedAlerts.filter((x) => x !== id) : s.dismissedAlerts,
        })),
      setGestures: (id, gestures) =>
        set((s) => ({ devices: s.devices.map((d) => (d.id === id ? { ...d, gestures } : d)) })),
      createGroup: (name, buzz) => {
        const existing = get().groups.find((g) => g.name.toLowerCase() === name.trim().toLowerCase());
        if (existing) return existing.id;
        const id = `g-${Date.now().toString(36)}`;
        set((s) => ({ groups: [...s.groups, { id, name: name.trim(), buzz, adminIds: [ME] }] }));
        return id;
      },
      renameGroup: (groupId, name) => set((s) => ({ groups: s.groups.map((g) => (g.id === groupId ? { ...g, name: name.trim() } : g)) })),
      setGroupBuzz: (groupId, buzz) => set((s) => ({ groups: s.groups.map((g) => (g.id === groupId ? { ...g, buzz } : g)) })),
      setGroupAdmin: (groupId, memberId, admin) =>
        set((s) => ({
          groups: s.groups.map((g) => {
            if (g.id !== groupId) return g;
            const ids = new Set(g.adminIds ?? [ME]);
            if (admin) ids.add(memberId);
            else ids.delete(memberId);
            return { ...g, adminIds: [...ids] };
          }),
        })),
      deleteGroup: (groupId) =>
        set((s) => ({
          groups: s.groups.filter((g) => g.id !== groupId),
          amigos: s.amigos.map((a) => (a.groupId === groupId ? { ...a, groupId: undefined } : a)),
        })),
      setAmigoGroup: (amigoId, groupId) =>
        set((s) => ({ amigos: s.amigos.map((a) => (a.id === amigoId ? { ...a, groupId } : a)) })),
      sendInvite: (deviceId, email, groupId) =>
        set((s) => ({
          devices: s.devices.map((d) =>
            d.id === deviceId
              ? { ...d, invites: [...(d.invites ?? []), { id: `inv-${Date.now().toString(36)}`, email, sentAt: Date.now(), groupId }] }
              : d,
          ),
        })),
      cancelInvite: (deviceId, inviteId) =>
        set((s) => ({
          devices: s.devices.map((d) => (d.id === deviceId ? { ...d, invites: (d.invites ?? []).filter((i) => i.id !== inviteId) } : d)),
        })),
      addAmigoToDevice: (deviceId, amigoId) =>
        set((s) => ({
          devices: s.devices.map((d) =>
            d.id === deviceId && !(d.amigoIds ?? []).includes(amigoId) ? { ...d, amigoIds: [...(d.amigoIds ?? []), amigoId] } : d,
          ),
        })),
      updateFirmware: (deviceId) =>
        set((s) => ({
          devices: s.devices.map((d) => (d.id === deviceId ? { ...d, firmware: PRODUCTS[d.product].firmware.latest } : d)),
        })),
      setLost: (deviceId, lost) =>
        set((s) => ({ devices: s.devices.map((d) => (d.id === deviceId ? { ...d, lost: lost ?? undefined } : d)) })),
      removeDevice: (id) => set((s) => ({ devices: s.devices.filter((d) => d.id !== id) })),

      dismissedAlerts: [],
      dismissAlert: (deviceId) => set((s) => ({ dismissedAlerts: [...new Set([...s.dismissedAlerts, deviceId])] })),
      appVersion: '0.1.0',
      availableVersion: '0.2.0',
      installUpdate: () => set((s) => ({ appVersion: s.availableVersion ?? s.appVersion, availableVersion: null })),
      resetDemo: () => set({ user: null, devices: [], amigos: SAMPLE_AMIGOS, groups: [], appVersion: '0.1.0', availableVersion: '0.2.0' }),

      toggleAmigoSharing: (id) =>
        set((s) => ({ amigos: s.amigos.map((a) => (a.id === id ? { ...a, sharing: !a.sharing } : a)) })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
    }),
    {
      name: 'rovelo.v1',
      storage: safeStorage,
      version: 4,
      // v1 stored three flat Nabi gestures; v2 stores them per category.
      // v3: trackers paired before rough locations existed get one.
      migrate: (persisted, version) => {
        const s = persisted as Partial<AppState>;
        if (version < 2 && s.devices) {
          s.devices = s.devices.map((d) => (d.product === 'nabi' ? { ...d, gestures: defaultGestures() } : d));
        }
        if (version < 3 && s.devices) {
          s.devices = s.devices.map((d) => (d.place ? d : { ...d, place: randomPlace() }));
        }
        if (version < 4 && s.devices) {
          // v4: the sample Camera bag had its alert off while still showing a reminder
          s.devices = s.devices.map((d) => (d.id === 'd-7731' ? { ...d, leftBehindAlert: true } : d));
        }
        return s as AppState;
      },
    },
  ),
);

export const useDevice = (id: string) => useApp((s) => s.devices.find((d) => d.id === id));
