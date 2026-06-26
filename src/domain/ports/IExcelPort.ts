// ─────────────────────────────────────────────
// Port: Excel Processing
// ─────────────────────────────────────────────

export interface IExcelPort {
  /** Lee un archivo Excel y devuelve los usernames */
  parseUsernames(file: File): Promise<string[]>;
}
