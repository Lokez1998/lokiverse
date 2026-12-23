import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist/client',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react')) return 'vendor-react';
          if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
          if (id.includes('node_modules/acorn')) return 'vendor-ast';
          if (id.includes('/src/data/labs-')) return 'data-labs';
          if (id.includes('/src/data/')) return 'data-extras';
          return undefined;
        }
      }
    }
  }
});
