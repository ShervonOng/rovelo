import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { safeStorage } from './storage';
import type { Device, GestureMap, ProductKind } from '@/features/devices/types';
import { PRODUCTS, defaultGestures } from '@/features/devices/catalog';
import { ME, type Amigo, type AmigoGroup, type AmigoRequest } from '@/features/amigos/types';
import { SAMPLE_AMIGOS, SAMPLE_GROUPS, sampleRequests } from '@/features/amigos/sample';

export interface User {
  name: string;
  email: string;
  /** Small data-URL avatar (downscaled before saving). Initials show when absent. */
  photo?: string;
}

export interface Settings {
  notifications: boolean;
  haptics: boolean;
  /** Install new tracker firmware automatically when a device is in range. */
  autoUpdate: boolean;
  units: 'metric' | 'imperial';
}

interface AppState {
  user: User | null;
  devices: Device[];
  amigos: Amigo[];
  groups: AmigoGroup[];
  /** People asking you to share — answered with acceptRequest / declineRequest. */
  requests: AmigoRequest[];
  settings: Settings;
  /** The Nabi used for Find my Amigo. Exactly one when you own any Nabi — see `amigoNabiOf`. */
  amigoNabiId: string | null;

  // session
  signIn: (user: User, opts?: { returning?: boolean }) => void;
  signOut: () => void;
  updateUser: (patch: Partial<User>) => void;

  // devices
  addDevice: (input: { product: ProductKind; code: string; batteryPct: number; distanceM: number }) => Device;
  updateDevice: (id: string, patch: Partial<Device>) => void;
  setGestures: (id: string, g: GestureMap) => void;
  sendInvite: (deviceId: string, email: string, groupId?: string, buzz?: number[]) => void;
  setAmigoBuzz: (amigoId: string, buzz?: number[]) => void;
  /** Creates a group (or returns the existing one with that name) and returns its id. */
  createGroup: (name: string, buzz?: number[]) => string;
  renameGroup: (groupId: string, name: string) => void;
  setGroupBuzz: (groupId: string, buzz?: number[]) => void;
  setGroupAdmin: (groupId: string, memberId: string, admin: boolean) => void;
  /** Removes the group; its Amigos stay as individual Amigos. */
  deleteGroup: (groupId: string) => void;
  setAmigoGroup: (amigoId: string, groupId?: string) => void;
  cancelInvite: (deviceId: string, inviteId: string) => void;
  acceptRequest: (requestId: string) => void;
  /** Demo: a new friend appears (e.g. someone scanned your QR code). Returns the new Amigo. */
  createDemoAmigo: () => Amigo;
  declineRequest: (requestId: string) => void;
  addAmigoToDevice: (deviceId: string, amigoId: string) => void;
  removeAmigoFromDevice: (deviceId: string, amigoId: string) => void;
  /** Designate which Nabi is used for Find my Amigo; its Amigos and requests move with it. */
  setAmigoNabi: (deviceId: string) => void;
  /** Turn automatic firmware updates on/off. Turning on updates every device in range right away. */
  setAutoUpdate: (on: boolean) => void;
  /** Install the latest tracker software on a device. */
  updateFirmware: (deviceId: string) => void;

  /** Left-behind reminders the user closed (tracker ids); cleared when the tracker is back in range. */
  dismissedAlerts: string[];
  dismissAlert: (deviceId: string) => void;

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
      addedAt: minutesAgo(60 * 24 * 12),
    },
    {
      id: 'd-3326',
      firmware: PRODUCTS.nabi.firmware.latest,
      place: randomPlace(),
      code: '3326',
      product: 'nabi',
      name: 'Backpack',
      connected: true,
      distanceM: 6,
      batteryPct: 72,
      lastSeenAt: minutesAgo(1),
      leftBehindAlert: true,
      gestures: defaultGestures(),
      addedAt: minutesAgo(60 * 24 * 7),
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
      requests: [],
      settings: { notifications: true, haptics: true, autoUpdate: false, units: 'metric' },
      amigoNabiId: null,

      signIn: (user, opts) =>
        set({
          user,
          devices: opts?.returning ? sampleDevices() : [],
          // new accounts start with no groups; amigos lose sample groups so the first group is created by the user
          amigos: opts?.returning ? SAMPLE_AMIGOS : SAMPLE_AMIGOS.map((a) => ({ ...a, groupId: undefined })),
          groups: opts?.returning ? SAMPLE_GROUPS : [],
          requests: opts?.returning ? sampleRequests() : [],
          amigoNabiId: opts?.returning ? 'd-4509' : null,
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
          gestures: product === 'nabi' ? defaultGestures() : undefined,
          ...(get().settings.autoUpdate ? { firmware: spec.firmware.latest } : {}),
          place: randomPlace(), // mock: stands in for the phone's rough location at pairing
          addedAt: Date.now(),
        };
        set((s) => ({ devices: [...s.devices, device] }));
        return device;
      },
      updateDevice: (id, patch) =>
        set((s) => ({
          devices: s.devices.map((d) => {
            if (d.id !== id) return d;
            const next = { ...d, ...patch };
            // auto-update: a tracker coming back in range picks up new firmware
            return s.settings.autoUpdate && next.connected ? { ...next, firmware: PRODUCTS[d.product].firmware.latest } : next;
          }),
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
      setAmigoBuzz: (amigoId, buzz) => set((s) => ({ amigos: s.amigos.map((a) => (a.id === amigoId ? { ...a, buzz } : a)) })),
      sendInvite: (deviceId, email, groupId, buzz) =>
        set((s) => ({
          devices: s.devices.map((d) =>
            d.id === deviceId
              ? { ...d, invites: [...(d.invites ?? []), { id: `inv-${Date.now().toString(36)}`, email, sentAt: Date.now(), groupId, buzz: groupId ? undefined : buzz }] }
              : d,
          ),
        })),
      acceptRequest: (requestId) =>
        set((s) => {
          const r = s.requests.find((x) => x.id === requestId);
          if (!r) return {};
          const amigo: Amigo = {
            id: `a-${requestId}`,
            name: r.name,
            relation: s.groups.find((g) => g.id === r.groupId)?.name ?? 'Amigo',
            distanceM: 650,
            place: 'Nearby',
            sharing: true,
            tint: r.tint,
            groupId: r.groupId,
          };
          const nabi = amigoNabiOf(s);
          return {
            requests: s.requests.filter((x) => x.id !== requestId),
            amigos: [...s.amigos, amigo],
            devices: s.devices.map((d) => (d.id === nabi?.id ? { ...d, amigoIds: [...(d.amigoIds ?? []), amigo.id] } : d)),
          };
        }),
      createDemoAmigo: () => {
        const taken = new Set(get().amigos.map((a) => a.name));
        const name = DEMO_NAMES.find((n) => !taken.has(n)) ?? `Friend ${get().amigos.length + 1}`;
        const tints = ['#EB7B55', '#ADF0C7', '#F6E1D3', '#E7E7E7'];
        const amigo: Amigo = {
          id: `a-${Date.now().toString(36)}`,
          name,
          relation: 'Amigo',
          distanceM: 200 + Math.round(Math.random() * 4000),
          place: randomPlace().split(',')[0],
          sharing: true,
          tint: tints[get().amigos.length % tints.length],
        };
        set((s) => ({ amigos: [...s.amigos, amigo] }));
        return amigo;
      },
      declineRequest: (requestId) => set((s) => ({ requests: s.requests.filter((x) => x.id !== requestId) })),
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
      removeAmigoFromDevice: (deviceId, amigoId) =>
        set((s) => ({
          devices: s.devices.map((d) => (d.id === deviceId ? { ...d, amigoIds: (d.amigoIds ?? []).filter((x) => x !== amigoId) } : d)),
        })),
      updateFirmware: (deviceId) =>
        set((s) => ({
          devices: s.devices.map((d) => (d.id === deviceId ? { ...d, firmware: PRODUCTS[d.product].firmware.latest } : d)),
        })),
      setAmigoNabi: (deviceId) =>
        set((s) => {
          const from = amigoNabiOf(s);
          if (!from || from.id === deviceId) return { amigoNabiId: deviceId };
          return {
            amigoNabiId: deviceId,
            devices: s.devices.map((d) =>
              d.id === from.id
                ? { ...d, amigoIds: [], invites: [] }
                : d.id === deviceId
                  ? { ...d, amigoIds: [...new Set([...(d.amigoIds ?? []), ...(from.amigoIds ?? [])])], invites: [...(d.invites ?? []), ...(from.invites ?? [])] }
                  : d,
            ),
          };
        }),
      setAutoUpdate: (on) =>
        set((s) => ({
          settings: { ...s.settings, autoUpdate: on },
          devices: on ? s.devices.map((d) => (d.connected ? { ...d, firmware: PRODUCTS[d.product].firmware.latest } : d)) : s.devices,
        })),
      removeDevice: (id) =>
        set((s) => {
          const was = amigoNabiOf(s);
          const devices = s.devices.filter((d) => d.id !== id);
          if (was?.id !== id) return { devices };
          // the Find my Amigo Nabi was removed → the next Nabi takes over, Amigos included
          const next = devices.find((d) => d.product === 'nabi');
          return {
            amigoNabiId: next?.id ?? null,
            devices: devices.map((d) => (d.id === next?.id ? { ...d, amigoIds: was.amigoIds, invites: was.invites } : d)),
          };
        }),

      dismissedAlerts: [],
      dismissAlert: (deviceId) => set((s) => ({ dismissedAlerts: [...new Set([...s.dismissedAlerts, deviceId])] })),
      resetDemo: () => set({ user: null, devices: [], amigos: SAMPLE_AMIGOS, groups: [], requests: [], amigoNabiId: null }),

      toggleAmigoSharing: (id) =>
        set((s) => ({ amigos: s.amigos.map((a) => (a.id === id ? { ...a, sharing: !a.sharing } : a)) })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
    }),
    {
      name: 'rovelo.v1',
      storage: safeStorage,
      version: 7,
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
        if (version < 5) {
          // v5: the app version now comes from the build, not the store
          const old = s as Record<string, unknown>;
          delete old.appVersion;
          delete old.availableVersion;
        }
        if (version < 6 && s.devices) {
          // v6: Share location and Lost mode were removed from trackers
          s.devices = s.devices.map((d) => {
            const { sharing: _s, lost: _l, ...rest } = d as Device & { sharing?: unknown; lost?: unknown };
            return rest;
          });
        }
        if (version < 7) {
          // v7: incoming requests; Mei Lin is nearby in the demo
          const st = s as Partial<AppState>;
          st.requests = st.user ? sampleRequests() : [];
          st.amigos = st.amigos?.map((a) => (a.id === 'a1' ? { ...a, distanceM: 40 } : a));
        }
        return s as AppState;
      },
    },
  ),
);

export const useDevice = (id: string) => useApp((s) => s.devices.find((d) => d.id === id));

const DEMO_NAMES = ['Priya', 'Wei Jie', 'Hana', 'Omar', 'Chloe', 'Daniel', 'Aisha', 'Ken', 'Sofia', 'Ravi'];

/**
 * The Nabi used for Find my Amigo: the designated one, or the first Nabi you
 * own if none is designated (so there's always exactly one while you own any).
 */
export function amigoNabiOf(s: Pick<AppState, 'devices' | 'amigoNabiId'>): Device | undefined {
  const nabis = s.devices.filter((d) => d.product === 'nabi');
  return nabis.find((d) => d.id === s.amigoNabiId) ?? nabis[0];
}

export const useAmigoNabi = () => useApp((s) => amigoNabiOf(s));
