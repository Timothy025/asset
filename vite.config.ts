import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  server: {
    port: 3001,
    open: true,
  },
  build: {
    outDir: 'build',
  },
  resolve: {
    dedupe: ['react', 'react-dom', 'mobx', 'mobx-react', 'rsuite'],
  },
});
