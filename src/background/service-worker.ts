// ─────────────────────────────────────────────
// Background Service Worker
// Orquesta la comunicación entre Side Panel,
// Content Scripts y pestañas de Backstage
// ─────────────────────────────────────────────

import type { RuntimeMessage } from '@shared/types';
import { BACKSTAGE_BASE_URL } from '@shared/constants';

/**
 * Configura el Side Panel para que sea global (persistente al cambiar de pestaña).
 * Esto evita que el panel se reinicie cuando el reclutador salta entre pestañas.
 */
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

/**
 * Listener principal de mensajes.
 * Actúa como router entre los distintos contextos de la extensión.
 */
chrome.runtime.onMessage.addListener(
  (
    message: RuntimeMessage,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response?: unknown) => void,
  ) => {
    switch (message.type) {
      case 'CONTENT_READY': {
        // Registra que el content script está activo en esta pestaña
        const tabId = sender.tab?.id;
        if (tabId) {
          console.warn(`[Assistik] Content script ready on tab ${tabId}`);
        }
        sendResponse({ ok: true });
        break;
      }

      case 'SCAN_REQUEST': {
        // Reenvía la solicitud al content script de la pestaña indicada
        if (message.tabId) {
          chrome.tabs
            .sendMessage(message.tabId, message)
            .then(sendResponse)
            .catch((err) => {
              console.error(`[Assistik] Scan error on tab ${message.tabId}:`, err);
              sendResponse([]);
            });
          return true; // Respuesta asíncrona
        }
        sendResponse([]);
        break;
      }

      case 'SCAN_RESULT':
      case 'COPY_TO_CLIPBOARD':
      case 'TAB_CHANGED':
        // Estos mensajes se manejan directamente en el Side Panel
        break;
    }

    return false;
  },
);

/**
 * Escucha cambios de pestaña activa y notifica al Side Panel.
 * Esto permite que el Side Panel sepa en qué pestaña está el reclutador.
 */
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url?.startsWith(BACKSTAGE_BASE_URL)) {
      // Notifica al Side Panel del cambio de pestaña
      chrome.runtime.sendMessage({
        type: 'TAB_CHANGED',
        tabId: activeInfo.tabId,
        url: tab.url,
      } satisfies RuntimeMessage);
    }
  } catch {
    // Tab may have been closed
  }
});

/**
 * Al instalar o actualizar, inyecta el content script en las pestañas
 * de Backstage que ya estén abiertas.
 */
chrome.runtime.onInstalled.addListener(async () => {
  const tabs = await chrome.tabs.query({ url: `${BACKSTAGE_BASE_URL}/*` });

  for (const tab of tabs) {
    if (tab.id) {
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['src/content/backstage-scanner.ts'],
        });
      } catch {
        // Content script already injected or tab not accessible
      }
    }
  }
});
