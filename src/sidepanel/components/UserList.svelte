<script lang="ts">
  import {
    User,
    CheckCircle2,
    XCircle,
    MessageSquare,
    Clock,
    Copy,
    ChevronLeft,
    ChevronRight,
    ScanSearch,
  } from '@lucide/svelte';
  import {
    batches,
    currentBatch,
    currentBatchIndex,
    totalBatches,
  } from '../stores/batchStore';
  import { addToast } from '../stores/uiStore';
  import {
    getBatchUsernamesText,
    getBatchStats,
    applyValidationResults,
    getNextValidUser,
  } from '@domain/services/BatchService';
  import { filterValidUsers } from '@domain/services/ValidationService';
  import { ChromeClipboardAdapter } from '@adapters/chrome/ChromeClipboardAdapter';
  import { ChromeTabAdapter } from '@adapters/chrome/ChromeTabAdapter';
  import type { UserValidationStatus, ScanResult } from '@shared/types';
  import styles from './UserList.module.scss';

  const clipboard = new ChromeClipboardAdapter();
  const tabs = new ChromeTabAdapter();

  let scanning = false;

  const statusConfig: Record<
    UserValidationStatus,
    { icon: typeof CheckCircle2; label: string; className: string }
  > = {
    pending: { icon: Clock, label: 'Pendiente', className: styles.statusPending },
    valid: { icon: CheckCircle2, label: 'Disponible', className: styles.statusValid },
    invalid: { icon: XCircle, label: 'No disponible', className: styles.statusInvalid },
    messaged: { icon: MessageSquare, label: 'Contactado', className: styles.statusMessaged },
  };

  async function copyBatchToClipboard() {
    if (!$currentBatch) return;
    const text = getBatchUsernamesText($currentBatch);
    await clipboard.writeText(text);
    addToast('success', `${$currentBatch.users.length} nombres copiados al portapapeles`);
  }

  async function scanCurrentTab() {
    scanning = true;
    try {
      const activeTab = await tabs.getActiveTab();
      if (!activeTab?.id) {
        addToast('error', 'No hay pestaña activa de Backstage');
        return;
      }

      const results: ScanResult[] = await tabs.requestScan(activeTab.id);
      if (results.length === 0) {
        addToast('warning', 'No se encontraron resultados en la tabla');
        return;
      }

      const validSet = filterValidUsers(results);
      if ($currentBatch) {
        const updated = applyValidationResults($currentBatch, validSet);
        batches.update((all) =>
          all.map((b) => (b.id === updated.id ? updated : b)),
        );
        const stats = getBatchStats(updated);
        addToast('info', `${stats.valid} válidos · ${stats.invalid} no disponibles`);
      }
    } catch (err) {
      addToast('error', 'Error al escanear la página');
    } finally {
      scanning = false;
    }
  }

  function prevBatch() {
    currentBatchIndex.update((i) => Math.max(0, i - 1));
  }

  function nextBatch() {
    currentBatchIndex.update((i) => Math.min($totalBatches - 1, i + 1));
  }

  async function copyUsername(username: string) {
    await clipboard.writeText(username);
    addToast('info', `"${username}" copiado`);
  }

  $: stats = $currentBatch ? getBatchStats($currentBatch) : null;
</script>

<div class={styles.container}>
  <!-- Batch navigation -->
  <div class={styles.batchNav}>
    <button
      class={styles.navBtn}
      on:click={prevBatch}
      disabled={$currentBatchIndex === 0}
      aria-label="Lote anterior"
    >
      <ChevronLeft size={16} />
    </button>

    <span class={styles.batchLabel}>
      Lote {$currentBatchIndex + 1} / {$totalBatches}
    </span>

    <button
      class={styles.navBtn}
      on:click={nextBatch}
      disabled={$currentBatchIndex >= $totalBatches - 1}
      aria-label="Lote siguiente"
    >
      <ChevronRight size={16} />
    </button>
  </div>

  <!-- Action buttons -->
  <div class={styles.actions}>
    <button
      id="copy-batch-btn"
      class={styles.actionBtn}
      on:click={copyBatchToClipboard}
    >
      <Copy size={14} />
      Copiar lote
    </button>

    <button
      id="scan-btn"
      class="{styles.actionBtn} {styles.actionBtnPrimary}"
      on:click={scanCurrentTab}
      disabled={scanning}
    >
      <ScanSearch size={14} />
      {scanning ? 'Escaneando...' : 'Escanear tabla'}
    </button>
  </div>

  <!-- Stats bar -->
  {#if stats}
    <div class={styles.statsRow}>
      <span class={styles.statItem} style="--stat-color: {stats.valid > 0 ? '#10B981' : '#8E95A3'}">
        ✓ {stats.valid}
      </span>
      <span class={styles.statItem} style="--stat-color: #EF4444">
        ✗ {stats.invalid}
      </span>
      <span class={styles.statItem} style="--stat-color: #3B82F6">
        ✉ {stats.messaged}
      </span>
      <span class={styles.statItem} style="--stat-color: #F59E0B">
        ◷ {stats.pending}
      </span>
    </div>
  {/if}

  <!-- User list -->
  <div class={styles.list}>
    {#if $currentBatch}
      {#each $currentBatch.users as user (user.id)}
        {@const config = statusConfig[user.status]}
        <div class="{styles.userRow} {config.className}">
          <div class={styles.userInfo}>
            <User size={13} strokeWidth={1.8} />
            <span class={styles.username}>{user.username}</span>
          </div>

          <div class={styles.userActions}>
            <span class={styles.statusLabel}>{config.label}</span>

            {#if user.status === 'valid'}
              <button
                class={styles.copyBtn}
                on:click={() => copyUsername(user.username)}
                title="Copiar nombre"
              >
                <Copy size={12} />
              </button>
            {/if}
          </div>
        </div>
      {/each}
    {/if}
  </div>
</div>
