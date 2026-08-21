import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import path from 'path';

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
    alias: {
      react: path.resolve('./node_modules/react'),
      'react-dom': path.resolve('./node_modules/react-dom'),
      mobx: path.resolve('./node_modules/mobx'),
      'mobx-react': path.resolve('./node_modules/mobx-react')
    },
    dedupe: ['react', 'react-dom', 'mobx', 'mobx-react', 'rsuite'],
  },
});
