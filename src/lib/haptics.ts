import { useApp } from '@/store/appStore';

const PATTERN = { light: 8, medium: 16, success: [10, 40, 18] } as const;

/** Thin haptics wrapper — maps to expo-haptics / UIImpactFeedback in a native build. */
export function haptic(kind: keyof typeof PATTERN) {
  if (!useApp.getState().settings.haptics) return;
  try {
    navigator.vibrate?.(PATTERN[kind] as number | number[]);
  } catch {
    /* unsupported */
  }
}
