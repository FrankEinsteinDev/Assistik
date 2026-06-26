// ─────────────────────────────────────────────
// Store: UI State (Cooldown, Notifications, Tabs)
// ─────────────────────────────────────────────

import { writable, derived } from 'svelte/store';

/** Indica si el cooldown antibot está activo */
export const cooldownActive = writable<boolean>(false);

/** Milisegundos restantes del cooldown */
export const cooldownRemaining = writable<number>(0);

/** Duración total del cooldown actual (para calcular progreso) */
export const cooldownTotal = writable<number>(0);

/** Tab ID de la pestaña A (Comprobación/Búsqueda) */
export const tabAId = writable<number | null>(null);

/** Tab ID de la pestaña B (Mensajería) */
export const tabBId = writable<number | null>(null);

/** Vista activa del Side Panel */
export type PanelView = 'login' | 'upload' | 'batch' | 'messaging' | 'admin';
export const currentView = writable<PanelView>('login');

/** Notificación toast */
export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}
export const toasts = writable<ToastNotification[]>([]);

/** Progreso del cooldown (0 → 100) */
export const cooldownProgress = derived(
  [cooldownTotal, cooldownRemaining],
  ([$total, $remaining]) => {
    if ($total <= 0) return 100;
    return Math.min(100, Math.max(0, (($total - $remaining) / $total) * 100));
  },
);

/** Añade un toast temporal */
export function addToast(type: ToastNotification['type'], message: string) {
  const id = `toast_${Date.now()}`;
  toasts.update((t) => [...t, { id, type, message }]);

  setTimeout(() => {
    toasts.update((t) => t.filter((toast) => toast.id !== id));
  }, 4000);
}
