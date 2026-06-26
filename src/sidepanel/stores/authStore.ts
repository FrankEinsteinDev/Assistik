// ─────────────────────────────────────────────
// Store: Authentication State
// ─────────────────────────────────────────────

import { writable, derived } from 'svelte/store';
import type { AuthSession } from '@shared/types';

export const authSession = writable<AuthSession | null>(null);
export const authLoading = writable<boolean>(true);
export const authError = writable<string | null>(null);

export const isAuthenticated = derived(authSession, ($session) => $session !== null);
export const isAdmin = derived(authSession, ($session) => $session?.role === 'admin');
export const userEmail = derived(authSession, ($session) => $session?.email ?? '');
