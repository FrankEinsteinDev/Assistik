// ─────────────────────────────────────────────
// Domain Service: Heuristic Timer (Anti-bot)
// Pure business logic — zero external dependencies
// ─────────────────────────────────────────────

import { COOLDOWN_MIN_MS, COOLDOWN_MAX_MS } from '@shared/constants';

/**
 * Genera un delay aleatorio dentro del rango heurístico configurado.
 * Utiliza distribución uniforme para evitar patrones detectables.
 */
export function generateCooldownMs(
  min: number = COOLDOWN_MIN_MS,
  max: number = COOLDOWN_MAX_MS,
): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Genera un delay con distribución gaussiana truncada para mayor naturalidad.
 * Media centrada en el rango, con deviación estándar del 15% del rango.
 */
export function generateNaturalCooldownMs(
  min: number = COOLDOWN_MIN_MS,
  max: number = COOLDOWN_MAX_MS,
): number {
  const mean = (min + max) / 2;
  const stddev = (max - min) * 0.15;

  // Box-Muller transform para distribución normal
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);

  const value = mean + z * stddev;
  return Math.floor(Math.max(min, Math.min(max, value)));
}

/**
 * Formatea milisegundos restantes a formato "Xs" para la UI.
 */
export function formatCooldownDisplay(remainingMs: number): string {
  const seconds = Math.ceil(remainingMs / 1000);
  return `${seconds}s`;
}

/**
 * Calcula el progreso del cooldown como porcentaje (0 → 100).
 */
export function getCooldownProgress(totalMs: number, remainingMs: number): number {
  if (totalMs <= 0) return 100;
  const elapsed = totalMs - remainingMs;
  return Math.min(100, Math.max(0, (elapsed / totalMs) * 100));
}
