<script lang="ts">
  import { LogIn, Mail, Lock, AlertCircle, Loader2 } from '@lucide/svelte';
  import { authSession, authLoading, authError } from '../stores/authStore';
  import { currentView } from '../stores/uiStore';
  import { SupabaseAuthAdapter } from '@adapters/supabase/SupabaseAuthAdapter';
  import styles from './LoginView.module.scss';

  const auth = new SupabaseAuthAdapter();

  let email = '';
  let password = '';
  let submitting = false;

  async function handleLogin() {
    if (!email.trim() || !password.trim()) return;

    submitting = true;
    authError.set(null);

    try {
      const session = await auth.signIn(email.trim(), password);
      authSession.set(session);
      currentView.set('upload');
    } catch (err) {
      authError.set(err instanceof Error ? err.message : 'Error de autenticación');
    } finally {
      submitting = false;
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') handleLogin();
  }
</script>

<div class={styles.container}>
  <div class={styles.card}>
    <div class={styles.iconWrapper}>
      <LogIn size={24} strokeWidth={1.5} />
    </div>

    <h2 class={styles.heading}>Iniciar Sesión</h2>
    <p class={styles.description}>
      Accede con las credenciales proporcionadas por tu administrador.
    </p>

    {#if $authError}
      <div class={styles.errorBanner}>
        <AlertCircle size={14} />
        <span>{$authError}</span>
      </div>
    {/if}

    <form class={styles.form} on:submit|preventDefault={handleLogin}>
      <label class={styles.field}>
        <span class={styles.label}>Correo electrónico</span>
        <div class={styles.inputWrapper}>
          <Mail size={14} class={styles.inputIcon} />
          <input
            id="login-email"
            type="email"
            bind:value={email}
            placeholder="tu@email.com"
            class={styles.input}
            autocomplete="email"
            disabled={submitting}
            on:keydown={handleKeydown}
          />
        </div>
      </label>

      <label class={styles.field}>
        <span class={styles.label}>Contraseña</span>
        <div class={styles.inputWrapper}>
          <Lock size={14} class={styles.inputIcon} />
          <input
            id="login-password"
            type="password"
            bind:value={password}
            placeholder="••••••••"
            class={styles.input}
            autocomplete="current-password"
            disabled={submitting}
            on:keydown={handleKeydown}
          />
        </div>
      </label>

      <button
        id="login-submit"
        type="submit"
        class={styles.submitBtn}
        disabled={submitting || !email.trim() || !password.trim()}
      >
        {#if submitting}
          <Loader2 size={16} class={styles.spinner} />
          Verificando...
        {:else}
          Acceder
        {/if}
      </button>
    </form>

    <p class={styles.footer}>
      Versión Beta · Solo acceso por invitación
    </p>
  </div>
</div>
