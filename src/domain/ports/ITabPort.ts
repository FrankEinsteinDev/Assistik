// ─────────────────────────────────────────────
// Port: Tab Operations
// ─────────────────────────────────────────────

import type { ScanResult, RuntimeMessage } from '@shared/types';

export interface ITabPort {
  /** Envía una solicitud de escaneo a un content script */
  requestScan(tabId: number): Promise<ScanResult[]>;
  /** Obtiene la pestaña activa actual */
  getActiveTab(): Promise<chrome.tabs.Tab | null>;
  /** Envía un mensaje a un tab */
  sendMessage(tabId: number, message: RuntimeMessage): Promise<unknown>;
  /** Escucha cambios de pestaña activa */
  onTabActivated(callback: (tabId: number) => void): () => void;
}
