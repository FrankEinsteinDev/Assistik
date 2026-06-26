// ─────────────────────────────────────────────
// Content Script: Backstage DOM Scanner
// Inyectado en https://live-backstage.tiktok.com/*
// ─────────────────────────────────────────────
// PRINCIPIO STEALTH: Este script NO inyecta HTML/CSS.
// Solo lee el DOM y envía datos al background/sidepanel.
// ─────────────────────────────────────────────

import type { ScanResult, RuntimeMessage } from '@shared/types';
import {
  VALIDATION_AVAILABLE_TEXT,
  VALIDATION_NORMAL_TEXT,
} from '@shared/constants';

/**
 * Escanea la tabla de resultados de búsqueda de Backstage.
 *
 * Estrategia:
 * 1. Localiza la tabla de resultados (buscando <table> o estructura de grilla).
 * 2. Itera sobre cada fila (<tr> o contenedor de fila).
 * 3. Extrae el username, disponibilidad y tipo de cada fila.
 * 4. Aplica la regla de validación: "disponible" + "normal" en la misma fila.
 *
 * NOTA: Los selectores se adaptan a la estructura observada de Backstage.
 * Si TikTok cambia el DOM, solo hay que actualizar los selectores aquí.
 */
function scanResultsTable(): ScanResult[] {
  const results: ScanResult[] = [];

  // ── Estrategia 1: Tablas HTML estándar ──
  const tables = document.querySelectorAll('table');

  for (const table of tables) {
    const rows = table.querySelectorAll('tbody tr');

    for (const row of rows) {
      const cells = row.querySelectorAll('td');
      if (cells.length < 2) continue;

      // Extrae texto de todas las celdas
      const cellTexts = Array.from(cells).map((cell) =>
        (cell.textContent ?? '').trim().toLowerCase(),
      );

      // Busca el username (primera celda con contenido relevante)
      const usernameCell = cells[0];
      const username = (usernameCell?.textContent ?? '').trim();

      if (!username) continue;

      // Busca las columnas que contengan "disponible" y "normal"
      const hasAvailable = cellTexts.some(
        (text) => text === VALIDATION_AVAILABLE_TEXT,
      );
      const hasNormal = cellTexts.some(
        (text) => text === VALIDATION_NORMAL_TEXT,
      );

      // Encuentra los textos exactos para el reporte
      const availability =
        cellTexts.find((t) => t === VALIDATION_AVAILABLE_TEXT) ?? cellTexts[1] ?? '';
      const type =
        cellTexts.find((t) => t === VALIDATION_NORMAL_TEXT) ?? cellTexts[2] ?? '';

      results.push({
        username,
        availability,
        type,
        isValid: hasAvailable && hasNormal,
      });
    }
  }

  // ── Estrategia 2: Divs con role="row" (tablas virtualizadas) ──
  if (results.length === 0) {
    const gridRows = document.querySelectorAll(
      '[role="row"], [class*="table-row"], [class*="TableRow"]',
    );

    for (const row of gridRows) {
      const cells = row.querySelectorAll(
        '[role="cell"], [role="gridcell"], [class*="table-cell"], [class*="TableCell"]',
      );
      if (cells.length < 2) continue;

      const cellTexts = Array.from(cells).map((cell) =>
        (cell.textContent ?? '').trim().toLowerCase(),
      );

      const username = (cells[0]?.textContent ?? '').trim();
      if (!username) continue;

      const hasAvailable = cellTexts.some(
        (text) => text === VALIDATION_AVAILABLE_TEXT,
      );
      const hasNormal = cellTexts.some(
        (text) => text === VALIDATION_NORMAL_TEXT,
      );

      const availability =
        cellTexts.find((t) => t === VALIDATION_AVAILABLE_TEXT) ?? '';
      const type =
        cellTexts.find((t) => t === VALIDATION_NORMAL_TEXT) ?? '';

      results.push({
        username,
        availability,
        type,
        isValid: hasAvailable && hasNormal,
      });
    }
  }

  return results;
}

/**
 * Listener de mensajes — responde a solicitudes de escaneo desde el Side Panel.
 */
chrome.runtime.onMessage.addListener(
  (
    message: RuntimeMessage,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: ScanResult[]) => void,
  ) => {
    if (message.type === 'SCAN_REQUEST') {
      // Pequeño delay para asegurar que el DOM ha renderizado los resultados
      setTimeout(() => {
        const results = scanResultsTable();
        sendResponse(results);
      }, 500);
      return true; // Indica respuesta asíncrona
    }
    return false;
  },
);

/**
 * Notifica al background que el content script está listo.
 */
chrome.runtime.sendMessage({
  type: 'CONTENT_READY',
  tabId: 0, // Se rellenará por el background con sender.tab.id
} satisfies RuntimeMessage);
