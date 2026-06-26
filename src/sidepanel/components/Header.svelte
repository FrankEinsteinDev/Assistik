<script lang="ts">
  import { Shield } from '@lucide/svelte';
  import { userEmail, isAdmin } from '../stores/authStore';
  import styles from './Header.module.scss';
</script>

<header class={styles.header}>
  <div class={styles.brand}>
    <div class={styles.logoMark}>
      <Shield size={18} strokeWidth={1.8} />
    </div>
    <div class={styles.brandText}>
      <h1 class={styles.title}>Assistik</h1>
      <span class={styles.subtitle}>Recruitment Suite</span>
    </div>
  </div>

  {#if $userEmail}
    <div class={styles.userInfo}>
      <span class={styles.email}>{$userEmail}</span>
      {#if $isAdmin}
        <span class={styles.roleBadge}>Admin</span>
      {/if}
    </div>
  {/if}
</header>
