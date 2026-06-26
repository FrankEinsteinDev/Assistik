<script lang="ts">
  import { MessageSquare, Copy, Settings } from '@lucide/svelte';
  import { messageTemplate, agencyName, currentBatch } from '../stores/batchStore';
  import { addToast } from '../stores/uiStore';
  import { formatMessage, getDefaultTemplate } from '@domain/services/MessageService';
  import { getNextValidUser } from '@domain/services/BatchService';
  import { ChromeClipboardAdapter } from '@adapters/chrome/ChromeClipboardAdapter';
  import styles from './MessageComposer.module.scss';

  const clipboard = new ChromeClipboardAdapter();

  let showEditor = false;

  $: nextUser = $currentBatch ? getNextValidUser($currentBatch) : null;

  $: preview = nextUser
    ? formatMessage($messageTemplate, {
        username: nextUser.username,
        agency: $agencyName || '[Tu Agencia]',
      })
    : '';

  async function copyMessage() {
    if (!preview) return;
    await clipboard.writeText(preview);
    addToast('success', 'Mensaje copiado al portapapeles');
  }

  function resetTemplate() {
    messageTemplate.set(getDefaultTemplate());
    addToast('info', 'Plantilla restaurada');
  }
</script>

<div class={styles.container}>
  <div class={styles.sectionHeader}>
    <MessageSquare size={16} strokeWidth={1.8} />
    <h3>Plantilla de Mensaje</h3>
    <button class={styles.settingsBtn} on:click={() => (showEditor = !showEditor)}>
      <Settings size={14} />
    </button>
  </div>

  {#if showEditor}
    <div class={styles.editorSection}>
      <label class={styles.field}>
        <span class={styles.label}>Nombre de Agencia</span>
        <input
          id="agency-name"
          type="text"
          bind:value={$agencyName}
          placeholder="Tu Agencia"
          class={styles.input}
        />
      </label>

      <label class={styles.field}>
        <span class={styles.label}>Cuerpo del mensaje</span>
        <textarea
          id="message-body"
          bind:value={$messageTemplate.body}
          class={styles.textarea}
          rows="4"
          placeholder="Usa {{username}} y {{agency}} como variables"
        ></textarea>
      </label>

      <div class={styles.variableHints}>
        <code>{'{{username}}'}</code>
        <code>{'{{agency}}'}</code>
      </div>
    </div>
  {/if}

  {#if nextUser}
    <div class={styles.previewCard}>
      <div class={styles.previewHeader}>
        <span class={styles.previewLabel}>Vista previa para</span>
        <strong>{nextUser.username}</strong>
      </div>
      <p class={styles.previewText}>{preview}</p>
    </div>

    <button
      id="copy-message-btn"
      class={styles.copyBtn}
      on:click={copyMessage}
    >
      <Copy size={14} />
      Copiar mensaje al portapapeles
    </button>
  {:else}
    <p class={styles.noUser}>
      No hay usuarios válidos pendientes en este lote.
    </p>
  {/if}
</div>
