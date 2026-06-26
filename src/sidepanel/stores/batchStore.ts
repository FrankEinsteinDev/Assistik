// ─────────────────────────────────────────────
// Store: Batch & Recruitment State
// ─────────────────────────────────────────────

import { writable, derived } from 'svelte/store';
import type { UserBatch, MessageTemplate, ScanResult } from '@shared/types';
import { getDefaultTemplate } from '@domain/services/MessageService';

/** Todos los lotes generados desde el Excel */
export const batches = writable<UserBatch[]>([]);

/** Índice del lote actualmente activo (0-indexed) */
export const currentBatchIndex = writable<number>(0);

/** Plantilla de mensaje activa */
export const messageTemplate = writable<MessageTemplate>(getDefaultTemplate());

/** Nombre de la agencia (para la plantilla) */
export const agencyName = writable<string>('');

/** Último resultado de escaneo recibido */
export const lastScanResults = writable<ScanResult[]>([]);

/** Índice del usuario válido actualmente seleccionado dentro del lote */
export const currentValidUserIndex = writable<number>(0);

/** Lote actualmente activo */
export const currentBatch = derived(
  [batches, currentBatchIndex],
  ([$batches, $index]) => $batches[$index] ?? null,
);

/** Total de lotes */
export const totalBatches = derived(batches, ($batches) => $batches.length);

/** Número total de usuarios cargados */
export const totalUsers = derived(batches, ($batches) =>
  $batches.reduce((sum, b) => sum + b.users.length, 0),
);
