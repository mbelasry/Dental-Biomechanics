import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('vite/preload-helper')) {
            return 'vendor';
          }
          if (
            normalized.includes('/node_modules/three/') ||
            normalized.includes('/node_modules/@react-three/fiber/') ||
            normalized.includes('/node_modules/@react-three/drei/')
          ) {
            return 'three-vendor';
          }
          if (
            normalized.includes('/node_modules/react/') ||
            normalized.includes('/node_modules/react-dom/') ||
            normalized.includes('/node_modules/scheduler/') ||
            normalized.includes('/node_modules/zustand/') ||
            normalized.includes('/node_modules/lucide-react/')
          ) {
            return 'vendor';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'node',
  },
});
