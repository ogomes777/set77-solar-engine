import { defineConfig } from 'vite';

// Build estático. O motor 3D (three) vai para um chunk separado, carregado sob demanda.
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    sourcemap: false,
    assetsInlineLimit: 2048,
    chunkSizeWarningLimit: 800,
  },
});
