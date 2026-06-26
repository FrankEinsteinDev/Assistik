// ─────────────────────────────────────────────
// Domain Service: Batch Management
// Pure business logic — zero external dependencies
// ─────────────────────────────────────────────

import type { RecruitUser, UserBatch } from '@shared/types';
import { BATCH_SIZE } from '@shared/constants';

let batchCounter = 0;

/**
 * Genera un ID único para cada lote.
 */
function generateBatchId(): string {
  batchCounter += 1;
  return `batch_${Date.now()}_${batchCounter}`;
}

/**
 * Genera un ID único para cada usuario.
 */
function generateUserId(username: string, row: number): string {
  return `user_${username}_${row}`;
}

/**
 * Divide un array de usernames en lotes de BATCH_SIZE (30).
 * Cada usuario inicia con status 'pending'.
 */
export function createBatches(usernames: string[]): UserBatch[] {
  const deduplicated = [...new Set(usernames.map((u) => u.trim()).filter(Boolean))];
  const batches: UserBatch[] = [];

  for (let i = 0; i < deduplicated.length; i += BATCH_SIZE) {
    const slice = deduplicated.slice(i, i + BATCH_SIZE);
    const batchIndex = Math.floor(i / BATCH_SIZE);
    const now = Date.now();

    const users: RecruitUser[] = slice.map((username, j) => ({
      id: generateUserId(username, i + j + 1),
      username,
      status: 'pending',
      excelRow: i + j + 1,
      updatedAt: now,
    }));

    batches.push({
      id: generateBatchId(),
      index: batchIndex,
      users,
      processedCount: 0,
      createdAt: now,
    });
  }

  return batches;
}

/**
 * Devuelve los usernames de un lote como texto separado por saltos de línea.
 * Listo para copiar al portapapeles y pegar en la búsqueda de Backstage.
 */
export function getBatchUsernamesText(batch: UserBatch): string {
  return batch.users.map((u) => u.username).join('\n');
}

/**
 * Actualiza el estado de validación de usuarios dentro de un lote
 * basándose en los resultados del escaneo del DOM.
 */
export function applyValidationResults(
  batch: UserBatch,
  validUsernames: Set<string>,
): UserBatch {
  const now = Date.now();
  const updatedUsers = batch.users.map((user) => {
    if (user.status === 'messaged') return user; // No retroceder

    const normalizedUsername = user.username.toLowerCase().trim();
    const isValid = validUsernames.has(normalizedUsername);

    return {
      ...user,
      status: isValid ? ('valid' as const) : ('invalid' as const),
      updatedAt: now,
    };
  });

  return { ...batch, users: updatedUsers };
}

/**
 * Marca un usuario como 'messaged' e incrementa el processedCount.
 */
export function markUserAsMessaged(batch: UserBatch, userId: string): UserBatch {
  const now = Date.now();
  let processedIncrement = 0;

  const updatedUsers = batch.users.map((user) => {
    if (user.id === userId && user.status !== 'messaged') {
      processedIncrement = 1;
      return { ...user, status: 'messaged' as const, updatedAt: now };
    }
    return user;
  });

  return {
    ...batch,
    users: updatedUsers,
    processedCount: batch.processedCount + processedIncrement,
  };
}

/**
 * Devuelve el siguiente usuario válido que aún no ha sido contactado.
 */
export function getNextValidUser(batch: UserBatch): RecruitUser | null {
  return batch.users.find((u) => u.status === 'valid') ?? null;
}

/**
 * Comprueba si todos los usuarios válidos del lote ya han sido contactados.
 */
export function isBatchComplete(batch: UserBatch): boolean {
  return batch.users.every((u) => u.status === 'invalid' || u.status === 'messaged');
}

/**
 * Obtiene estadísticas resumen de un lote.
 */
export function getBatchStats(batch: UserBatch) {
  const total = batch.users.length;
  const valid = batch.users.filter((u) => u.status === 'valid').length;
  const invalid = batch.users.filter((u) => u.status === 'invalid').length;
  const messaged = batch.users.filter((u) => u.status === 'messaged').length;
  const pending = batch.users.filter((u) => u.status === 'pending').length;

  return { total, valid, invalid, messaged, pending };
}
