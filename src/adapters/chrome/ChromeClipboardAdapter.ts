// ─────────────────────────────────────────────
// Adapter: Clipboard → IClipboardPort
// ─────────────────────────────────────────────

import type { IClipboardPort } from '@domain/ports';

export class ChromeClipboardAdapter implements IClipboardPort {
  async writeText(text: string): Promise<void> {
    await navigator.clipboard.writeText(text);
  }
}
