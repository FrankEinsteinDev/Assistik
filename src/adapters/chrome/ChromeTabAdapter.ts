// ─────────────────────────────────────────────
// Adapter: Chrome Tabs → ITabPort
// ─────────────────────────────────────────────

import type { ITabPort } from '@domain/ports';
import type { ScanResult, RuntimeMessage } from '@shared/types';

export class ChromeTabAdapter implements ITabPort {
  async requestScan(tabId: number): Promise<ScanResult[]> {
    const response = await chrome.tabs.sendMessage(tabId, {
      type: 'SCAN_REQUEST',
      tabId,
    } satisfies RuntimeMessage);

    return (response as ScanResult[]) ?? [];
  }

  async getActiveTab(): Promise<chrome.tabs.Tab | null> {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab ?? null;
  }

  async sendMessage(tabId: number, message: RuntimeMessage): Promise<unknown> {
    return chrome.tabs.sendMessage(tabId, message);
  }

  onTabActivated(callback: (tabId: number) => void): () => void {
    const handler = (info: chrome.tabs.TabActiveInfo) => {
      callback(info.tabId);
    };
    chrome.tabs.onActivated.addListener(handler);
    return () => chrome.tabs.onActivated.removeListener(handler);
  }
}
