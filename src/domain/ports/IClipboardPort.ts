// ─────────────────────────────────────────────
// Port: Clipboard Operations
// ─────────────────────────────────────────────

export interface IClipboardPort {
  /** Copia texto al portapapeles del sistema */
  writeText(text: string): Promise<void>;
}
