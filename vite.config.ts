import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
export default defineConfig({
  base: './',
  plugins: [react()],
  worker: { format: 'es' },
  build: { chunkSizeWarningLimit: 1500, rollupOptions: { input: { main: resolve(__dirname, 'index.html'), classic: resolve(__dirname, 'classic.html') } } },
});
