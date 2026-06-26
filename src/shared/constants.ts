// ─────────────────────────────────────────────
// Assistik — Shared Constants
// ─────────────────────────────────────────────

/** Tamaño de cada lote de usuarios */
export const BATCH_SIZE = 30;

/** Rango de cooldown heurístico (ms) */
export const COOLDOWN_MIN_MS = 6_000;
export const COOLDOWN_MAX_MS = 12_000;

/** Textos exactos requeridos en las columnas de la tabla de Backstage */
export const VALIDATION_AVAILABLE_TEXT = 'disponible';
export const VALIDATION_NORMAL_TEXT = 'normal';

/** URL base de TikTok LIVE Backstage */
export const BACKSTAGE_BASE_URL = 'https://live-backstage.tiktok.com';

/** Supabase config — reemplazar con valores reales */
export const SUPABASE_URL = 'https://rhegqwpcsqdvuywanbqu.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_V2FN8YaFW8HWOpttpN5tNg_bVv9DMIQ';

/** Clave de storage para estado persistente */
export const STORAGE_KEY_PANEL_STATE = 'assistik_panel_state';
export const STORAGE_KEY_AUTH = 'assistik_auth';

/** Límite de sesiones concurrentes */
export const MAX_CONCURRENT_SESSIONS = 1;
