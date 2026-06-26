// ─────────────────────────────────────────────
// Domain Service: Validation Rules
// Pure business logic — zero external dependencies
// ─────────────────────────────────────────────

import type { ScanResult } from '@shared/types';
import { VALIDATION_AVAILABLE_TEXT, VALIDATION_NORMAL_TEXT } from '@shared/constants';

/**
 * Regla de validación estricta:
 * Un usuario es válido si en la misma fila de resultados
 * existen dos columnas que contienen los textos exactos
 * "disponible" y "normal" (case-insensitive).
 */
export function isUserValid(availability: string, type: string): boolean {
  const normalizedAvailability = availability.toLowerCase().trim();
  const normalizedType = type.toLowerCase().trim();

  return (
    normalizedAvailability === VALIDATION_AVAILABLE_TEXT &&
    normalizedType === VALIDATION_NORMAL_TEXT
  );
}

/**
 * Filtra los resultados del escaneo y devuelve solo los usernames
 * que cumplen la regla de validación.
 */
export function filterValidUsers(scanResults: ScanResult[]): Set<string> {
  const validSet = new Set<string>();

  for (const result of scanResults) {
    if (isUserValid(result.availability, result.type)) {
      validSet.add(result.username.toLowerCase().trim());
    }
  }

  return validSet;
}

/**
 * Valida que un username sea aceptable (no vacío, sin caracteres extraños).
 */
export function isValidUsername(username: string): boolean {
  const trimmed = username.trim();
  if (trimmed.length === 0) return false;
  if (trimmed.length > 100) return false;
  // Permite alfanumérico, puntos, guiones bajos, guiones
  return /^[a-zA-Z0-9._\-\s]+$/.test(trimmed);
}

/**
 * Sanitiza una lista de usernames: elimina vacíos, duplicados y formatos inválidos.
 */
export function sanitizeUsernames(raw: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const name of raw) {
    const trimmed = name.trim();
    const lower = trimmed.toLowerCase();
    if (trimmed && !seen.has(lower) && isValidUsername(trimmed)) {
      seen.add(lower);
      result.push(trimmed);
    }
  }

  return result;
}
