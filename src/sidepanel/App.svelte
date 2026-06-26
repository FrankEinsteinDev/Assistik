<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { LogOut, ArrowLeft, Shield } from '@lucide/svelte';
  import Header from './components/Header.svelte';
  import LoginView from './components/LoginView.svelte';
  import BatchManager from './components/BatchManager.svelte';
  import UserList from './components/UserList.svelte';
  import MessageComposer from './components/MessageComposer.svelte';
  import CooldownTimer from './components/CooldownTimer.svelte';
  import AdminPanel from './components/AdminPanel.svelte';
  import { authSession, authLoading, isAdmin } from './stores/authStore';
  import { batches, currentBatch } from './stores/batchStore';
  import {
    currentView,
    cooldownActive,
    cooldownRemaining,
    cooldownTotal,
    toasts,
    addToast,
    type PanelView,
  } from './stores/uiStore';
  import { markUserAsMessaged, getNextValidUser } from '@domain/services/BatchService';
  import { generateNaturalCooldownMs } from '@domain/services/TimerService';
  import { SupabaseAuthAdapter } from '@adapters/supabase/SupabaseAuthAdapter';
  import { onMessage } from '@shared/messaging';
  import type { RuntimeMessage } from '@shared/types';
  import styles from './App.module.scss';

  const auth = new SupabaseAuthAdapter();
  let unsubAuth: (() => void) | null = null;
  let unsubMessage: (() => void) | null = null;

  onMount(async () => {
    // Restaurar sesión existente
    authLoading.set(true);
    try {
      const session = await auth.getSession();
      if (session) {
        authSession.set(session);
        currentView.set('upload');
      }
    } catch {
      // No session
    } finally {
      authLoading.set(false);
    }

    // Escuchar cambios de auth
    unsubAuth = auth.onAuthChange((session) => {
      authSession.set(session);
      if (!session) currentView.set('login');
    });

    // Escuchar mensajes del background (cambios de pestaña)
    unsubMessage = onMessage((message: RuntimeMessage) => {
      if (message.type === 'TAB_CHANGED') {
        // El Side Panel permanece activo — sólo refresca el contexto
      }
    });
  });

  onDestroy(() => {
    unsubAuth?.();
    unsubMessage?.();
  });

  async function handleLogout() {
    try {
      await auth.signOut();
      authSession.set(null);
      currentView.set('login');
      addToast('info', 'Sesión cerrada');
    } catch {
      addToast('error', 'Error al cerrar sesión');
    }
  }

  function handleNextUser() {
    if (!$currentBatch) return;

    const nextUser = getNextValidUser($currentBatch);
    if (!nextUser) {
      addToast('info', 'No quedan usuarios válidos en este lote');
      return;
    }

    // Marcar como contactado
    const updated = markUserAsMessaged($currentBatch, nextUser.id);
    batches.update((all) => all.map((b) => (b.id === updated.id ? updated : b)));

    // Iniciar cooldown heurístico
    const delay = generateNaturalCooldownMs();
    cooldownTotal.set(delay);
    cooldownRemaining.set(delay);
    cooldownActive.set(true);
  }

  function handleCooldownEnd() {
    addToast('success', 'Cooldown completado — puedes continuar');
  }

  function goBack() {
    if ($currentView === 'batch' || $currentView === 'admin') {
      currentView.set('upload');
    }
  }
</script>

<div class={styles.app}>
  <Header />

  <!-- Toast notifications -->
  {#if $toasts.length > 0}
    <div class={styles.toastContainer}>
      {#each $toasts as toast (toast.id)}
        <div class="{styles.toast} {styles[`toast_${toast.type}`]}">
          {toast.message}
        </div>
      {/each}
    </div>
  {/if}

  <main class={styles.main}>
    {#if $authLoading}
      <div class={styles.loadingScreen}>
        <div class={styles.pulse}></div>
        <span>Verificando sesión...</span>
      </div>
    {:else if $currentView === 'login'}
      <LoginView />
    {:else}
      <!-- Authenticated views -->
      <div class={styles.toolbar}>
        {#if $currentView === 'batch' || $currentView === 'admin'}
          <button class={styles.backBtn} on:click={goBack}>
            <ArrowLeft size={14} />
            Atrás
          </button>
        {/if}
        {#if $currentView === 'upload' && $isAdmin}
          <button class={styles.adminBtn} on:click={() => currentView.set('admin')}>
            <Shield size={13} />
            Administración
          </button>
        {/if}
        <div class={styles.spacer}></div>
        <button class={styles.logoutBtn} on:click={handleLogout}>
          <LogOut size={13} />
          Salir
        </button>
      </div>

      {#if $currentView === 'upload'}
        <BatchManager />
      {:else if $currentView === 'admin'}
        <AdminPanel />
      {:else if $currentView === 'batch'}
        <UserList />

        <CooldownTimer onCooldownEnd={handleCooldownEnd} />

        <MessageComposer />

        <!-- Next user action -->
        <div class={styles.nextAction}>
          <button
            id="next-user-btn"
            class={styles.nextBtn}
            on:click={handleNextUser}
            disabled={$cooldownActive || !$currentBatch}
          >
            Marcar enviado · Siguiente usuario
          </button>
        </div>
      {/if}
    {/if}
  </main>
</div>
