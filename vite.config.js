import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

/** Stamps built Service Worker cache key with package.json version so deploys purge stale chunks. */
function stampSwVersion() {
  return {
    name: 'stamp-sw-version',
    closeBundle() {
      const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));
      const swPath = path.resolve('dist', 'client', 'sw.js');
      if (fs.existsSync(swPath)) {
        const raw = fs.readFileSync(swPath, 'utf8');
        fs.writeFileSync(swPath, raw.replace('lokiverse-pwa-v2', `lokiverse-pwa-${pkg.version}`));
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), stampSwVersion()],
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
