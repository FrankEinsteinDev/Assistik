<script lang="ts">
  import { onDestroy } from 'svelte';
  import { Timer, SkipForward } from '@lucide/svelte';
  import {
    cooldownActive,
    cooldownRemaining,
    cooldownTotal,
    cooldownProgress,
  } from '../stores/uiStore';
  import { formatCooldownDisplay } from '@domain/services/TimerService';
  import styles from './CooldownTimer.module.scss';

  export let onCooldownEnd: () => void = () => {};

  let interval: ReturnType<typeof setInterval> | null = null;

  // Tick del countdown — decrementa cada 100ms
  $: if ($cooldownActive && !interval) {
    interval = setInterval(() => {
      cooldownRemaining.update((r) => {
        const next = r - 100;
        if (next <= 0) {
          cooldownActive.set(false);
          if (interval) clearInterval(interval);
          interval = null;
          onCooldownEnd();
          return 0;
        }
        return next;
      });
    }, 100);
  }

  $: if (!$cooldownActive && interval) {
    clearInterval(interval);
    interval = null;
  }

  onDestroy(() => {
    if (interval) clearInterval(interval);
  });

  $: display = formatCooldownDisplay($cooldownRemaining);
  $: progressPercent = $cooldownProgress;
</script>

{#if $cooldownActive}
  <div class={styles.container}>
    <div class={styles.ring}>
      <svg viewBox="0 0 48 48" class={styles.svg}>
        <circle
          cx="24"
          cy="24"
          r="20"
          class={styles.trackCircle}
        />
        <circle
          cx="24"
          cy="24"
          r="20"
          class={styles.progressCircle}
          style="stroke-dashoffset: {125.6 * (1 - progressPercent / 100)}"
        />
      </svg>
      <span class={styles.countdown}>{display}</span>
    </div>

    <div class={styles.info}>
      <span class={styles.label}>Cooldown de seguridad</span>
      <span class={styles.hint}>
        Espera antes de contactar al siguiente usuario
      </span>
    </div>
  </div>
{/if}
