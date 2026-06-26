// ─────────────────────────────────────────────
// Port: Authentication
// ─────────────────────────────────────────────

import type { AuthSession } from '@shared/types';

export interface IAuthPort {
  /** Inicia sesión con email/password */
  signIn(email: string, password: string): Promise<AuthSession>;
  /** Cierra la sesión activa */
  signOut(): Promise<void>;
  /** Obtiene la sesión activa, null si no hay */
  getSession(): Promise<AuthSession | null>;
  /** Registra un handler para cambios de sesión */
  onAuthChange(callback: (session: AuthSession | null) => void): () => void;
  /** Admin: envía invitación por email */
  inviteUser(email: string): Promise<void>;
}
