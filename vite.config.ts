import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  resolve: {
    dedupe: ['pixi.js'],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
