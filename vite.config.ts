import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { crx } from '@crxjs/vite-plugin';
import { resolve } from 'path';
import manifest from './manifest.json';

export default defineConfig({
  plugins: [
    svelte(),
    crx({ manifest }),
  ],
  resolve: {
    alias: {
      '@domain': resolve(__dirname, 'src/domain'),
      '@adapters': resolve(__dirname, 'src/adapters'),
      '@shared': resolve(__dirname, 'src/shared'),
      '@sidepanel': resolve(__dirname, 'src/sidepanel'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: (source: string, filename: string) => {
          // Skip partial files and global.scss — they manage their own imports
          const basename = filename.replace(/\\/g, '/').split('/').pop() || '';
          if (basename.startsWith('_') || basename === 'global.scss') {
            return source;
          }
          return `@use "src/sidepanel/styles/variables" as *;\n@use "src/sidepanel/styles/mixins" as *;\n${source}`;
        },
        loadPaths: [resolve(__dirname)],
      },
    },
    modules: {
      localsConvention: 'camelCase' as const,
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: process.env.NODE_ENV === 'development',
    rollupOptions: {
      input: {
        sidepanel: resolve(__dirname, 'src/sidepanel/sidepanel.html'),
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    hmr: {
      port: 5173,
    },
  },
});
