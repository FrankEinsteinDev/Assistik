<script lang="ts">
  import { UserPlus, Mail, Loader2 } from '@lucide/svelte';
  import { SupabaseAuthAdapter } from '@adapters/supabase/SupabaseAuthAdapter';
  import { addToast } from '../stores/uiStore';
  import styles from './AdminPanel.module.scss';

  const auth = new SupabaseAuthAdapter();

  let email = '';
  let inviting = false;

  async function handleInvite() {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    inviting = true;
    try {
      await auth.inviteUser(trimmedEmail);
      addToast('success', `Invitación enviada a ${trimmedEmail}`);
      email = '';
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Error al enviar la invitación');
    } finally {
      inviting = false;
    }
  }
</script>

<div class={styles.container}>
  <div class={styles.header}>
    <UserPlus size={16} strokeWidth={1.8} />
    <h3>Invitar al Equipo</h3>
  </div>

  <p class={styles.description}>
    Envía una invitación de acceso a un nuevo reclutador. Se registrará automáticamente bajo tu organización con rol de reclutador.
  </p>

  <form class={styles.form} on:submit|preventDefault={handleInvite}>
    <div class={styles.field}>
      <span class={styles.label}>Correo del Reclutador</span>
      <div class={styles.inputWrapper}>
        <Mail size={14} class={styles.inputIcon} />
        <input
          id="invite-email"
          type="email"
          bind:value={email}
          placeholder="reclutador@agencia.com"
          class={styles.input}
          required
          disabled={inviting}
        />
      </div>
    </div>

    <button
      id="invite-submit"
      type="submit"
      class={styles.submitBtn}
      disabled={inviting || !email.trim()}
    >
      {#if inviting}
        <Loader2 size={14} class={styles.spinner} />
        Invitando...
      {:else}
        Enviar Invitación
      {/if}
    </button>
  </form>
</div>
