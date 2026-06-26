// ─────────────────────────────────────────────
// Adapter: Supabase Auth → IAuthPort
// ─────────────────────────────────────────────

import type { IAuthPort } from '@domain/ports';
import type { AuthSession } from '@shared/types';
import { supabase } from './supabaseClient';

export class SupabaseAuthAdapter implements IAuthPort {
  async signIn(email: string, password: string): Promise<AuthSession> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw new Error(`Auth error: ${error.message}`);
    if (!data.session) throw new Error('No session returned');

    const role = await this.fetchUserRole(data.user.id);

    return {
      userId: data.user.id,
      email: data.user.email ?? email,
      role,
      accessToken: data.session.access_token,
      expiresAt: (data.session.expires_at ?? 0) * 1000,
    };
  }

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(`Sign out error: ${error.message}`);
  }

  async getSession(): Promise<AuthSession | null> {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return null;

    const role = await this.fetchUserRole(data.session.user.id);

    return {
      userId: data.session.user.id,
      email: data.session.user.email ?? '',
      role,
      accessToken: data.session.access_token,
      expiresAt: (data.session.expires_at ?? 0) * 1000,
    };
  }

  onAuthChange(callback: (session: AuthSession | null) => void): () => void {
    const { data } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session) {
        callback(null);
        return;
      }

      const role = await this.fetchUserRole(session.user.id);
      callback({
        userId: session.user.id,
        email: session.user.email ?? '',
        role,
        accessToken: session.access_token,
        expiresAt: (session.expires_at ?? 0) * 1000,
      });
    });

    return () => data.subscription.unsubscribe();
  }

  async inviteUser(email: string): Promise<void> {
    // Utiliza una Edge Function o RPC de Supabase para invitar al usuario
    const { error } = await supabase.rpc('invite_team_member', { target_email: email });
    if (error) throw new Error(`Invite error: ${error.message}`);
  }

  private async fetchUserRole(userId: string): Promise<'admin' | 'recruiter'> {
    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error fetching user role from profiles:', error.message, 'Code:', error.code, 'Details:', error.details);
      return 'recruiter';
    }
    if (!data) return 'recruiter';
    return data.role === 'admin' ? 'admin' : 'recruiter';
  }
}
