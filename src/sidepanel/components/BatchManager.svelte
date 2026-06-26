<script lang="ts">
  import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2 } from '@lucide/svelte';
  import { batches, currentBatchIndex, totalUsers, totalBatches } from '../stores/batchStore';
  import { currentView, addToast } from '../stores/uiStore';
  import { SheetJSAdapter } from '@adapters/excel/SheetJSAdapter';
  import { createBatches } from '@domain/services/BatchService';
  import { sanitizeUsernames } from '@domain/services/ValidationService';
  import styles from './BatchManager.module.scss';

  const excelAdapter = new SheetJSAdapter();

  let dragOver = false;
  let processing = false;
  let fileName = '';

  async function processFile(file: File) {
    if (!file) return;

    const validExtensions = ['.xlsx', '.xls', '.csv'];
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!validExtensions.includes(ext)) {
      addToast('error', 'Formato no válido. Usa .xlsx, .xls o .csv');
      return;
    }

    processing = true;
    fileName = file.name;

    try {
      const rawUsernames = await excelAdapter.parseUsernames(file);
      const cleaned = sanitizeUsernames(rawUsernames);

      if (cleaned.length === 0) {
        addToast('error', 'No se encontraron usernames válidos en el archivo.');
        processing = false;
        return;
      }

      const newBatches = createBatches(cleaned);
      batches.set(newBatches);
      currentBatchIndex.set(0);

      addToast('success', `${cleaned.length} usuarios en ${newBatches.length} lotes`);
      currentView.set('batch');
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Error al procesar el archivo');
    } finally {
      processing = false;
    }
  }

  function handleFileInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) processFile(file);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    dragOver = false;
    const file = event.dataTransfer?.files[0];
    if (file) processFile(file);
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    dragOver = true;
  }

  function handleDragLeave() {
    dragOver = false;
  }
</script>

<div class={styles.container}>
  <div class={styles.sectionHeader}>
    <FileSpreadsheet size={16} strokeWidth={1.8} />
    <h2>Cargar Lista de Usuarios</h2>
  </div>

  <p class={styles.description}>
    Sube un archivo Excel (.xlsx) con los usernames en la primera columna.
    Se agruparán automáticamente en lotes de 30.
  </p>

  <div
    class="{styles.dropZone} {dragOver ? styles.dropZoneActive : ''}"
    role="button"
    tabindex="0"
    on:drop={handleDrop}
    on:dragover={handleDragOver}
    on:dragleave={handleDragLeave}
  >
    {#if processing}
      <Loader2 size={28} class={styles.spinner} />
      <span class={styles.dropLabel}>Procesando {fileName}...</span>
    {:else}
      <Upload size={28} strokeWidth={1.5} />
      <span class={styles.dropLabel}>
        Arrastra tu archivo aquí
      </span>
      <span class={styles.dropHint}>o</span>
      <label class={styles.fileButton}>
        Seleccionar archivo
        <input
          id="file-upload"
          type="file"
          accept=".xlsx,.xls,.csv"
          class={styles.fileInput}
          on:change={handleFileInput}
        />
      </label>
    {/if}
  </div>

  {#if $totalUsers > 0}
    <div class={styles.statsBar}>
      <div class={styles.stat}>
        <CheckCircle2 size={14} />
        <span><strong>{$totalUsers}</strong> usuarios</span>
      </div>
      <div class={styles.stat}>
        <FileSpreadsheet size={14} />
        <span><strong>{$totalBatches}</strong> lotes</span>
      </div>
    </div>
  {/if}
</div>
