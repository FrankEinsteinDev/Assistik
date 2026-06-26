// ─────────────────────────────────────────────
// Adapter: SheetJS → IExcelPort
// ─────────────────────────────────────────────

import type { IExcelPort } from '@domain/ports';
import * as XLSX from 'xlsx';

export class SheetJSAdapter implements IExcelPort {
  /**
   * Lee la primera columna de la primera hoja del Excel.
   * Asume que la primera fila es header y las siguientes son usernames.
   */
  async parseUsernames(file: File): Promise<string[]> {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });

    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) throw new Error('El archivo Excel está vacío.');

    const sheet = workbook.Sheets[firstSheetName];
    if (!sheet) throw new Error('No se encontró la hoja de cálculo.');

    // Convierte a JSON — cada fila es un objeto con las columnas como claves
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: '',
    });

    if (rows.length === 0) throw new Error('La hoja de cálculo no contiene datos.');

    // Toma la primera columna (primera clave del primer objeto)
    const firstColumnKey = Object.keys(rows[0])[0];
    if (!firstColumnKey) throw new Error('No se encontró la columna de usernames.');

    const usernames: string[] = [];
    for (const row of rows) {
      const value = row[firstColumnKey];
      if (typeof value === 'string' && value.trim()) {
        usernames.push(value.trim());
      } else if (typeof value === 'number') {
        usernames.push(String(value));
      }
    }

    return usernames;
  }
}
