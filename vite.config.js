import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['fabric'],
  },
  build: {
    target: 'esnext',
    rollupOptions: {
      output: {
        manualChunks: {
          fabric: ['fabric'],
          pdf: ['jspdf', 'svg2pdf.js'],
        },
      },
    },
  },
});
