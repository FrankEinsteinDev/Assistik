// ─────────────────────────────────────────────
// Assistik — Shared Types
// ─────────────────────────────────────────────

/** Estado de validación de un usuario tras el escaneo del DOM */
export type UserValidationStatus = 'pending' | 'valid' | 'invalid' | 'messaged';

/** Usuario individual extraído del Excel */
export interface RecruitUser {
  id: string;
  username: string;
  status: UserValidationStatus;
  /** Fila original en el Excel (1-indexed) */
  excelRow: number;
  /** Timestamp del último cambio de estado */
  updatedAt: number;
}

/** Lote de 30 usuarios */
export interface UserBatch {
  id: string;
  index: number;
  users: RecruitUser[];
  /** Cuántos ya han sido procesados (válidos contactados) */
  processedCount: number;
  createdAt: number;
}

/** Resultado del escaneo del DOM de Backstage */
export interface ScanResult {
  username: string;
  availability: string;
  type: string;
  isValid: boolean;
}

/** Plantilla de mensaje configurable */
export interface MessageTemplate {
  id: string;
  name: string;
  body: string;
  /** Placeholders: {{username}}, {{agency}} */
  variables: string[];
}

/** Sesión autenticada */
export interface AuthSession {
  userId: string;
  email: string;
  role: 'admin' | 'recruiter';
  accessToken: string;
  expiresAt: number;
}

/** Mensaje entre background / content script / side panel */
export type RuntimeMessage =
  | { type: 'SCAN_REQUEST'; tabId: number }
  | { type: 'SCAN_RESULT'; data: ScanResult[] }
  | { type: 'COPY_TO_CLIPBOARD'; text: string }
  | { type: 'TAB_CHANGED'; tabId: number; url: string }
  | { type: 'CONTENT_READY'; tabId: number };

/** Estado global persistente del Side Panel */
export interface PanelState {
  currentBatchIndex: number;
  batches: UserBatch[];
  messageTemplate: MessageTemplate;
  cooldownActive: boolean;
  cooldownRemaining: number;
  currentValidUserIndex: number;
}
