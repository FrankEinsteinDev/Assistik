// ─────────────────────────────────────────────
// Assistik — Runtime Messaging Utilities
// ─────────────────────────────────────────────

import type { RuntimeMessage } from './types';

/**
 * Envía un mensaje al Service Worker (background).
 */
export function sendToBackground(message: RuntimeMessage): Promise<unknown> {
  return chrome.runtime.sendMessage(message);
}

/**
 * Envía un mensaje a un content script en una pestaña específica.
 */
export function sendToTab(tabId: number, message: RuntimeMessage): Promise<unknown> {
  return chrome.tabs.sendMessage(tabId, message);
}

/**
 * Escucha mensajes entrantes y ejecuta el handler correspondiente.
 * Devuelve una función para cancelar la suscripción.
 */
export function onMessage(
  handler: (
    message: RuntimeMessage,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response?: unknown) => void,
  ) => void | boolean,
): () => void {
  chrome.runtime.onMessage.addListener(handler);
  return () => chrome.runtime.onMessage.removeListener(handler);
}
