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
    dedupe: ['react', 'react-dom', 'mobx', 'mobx-react'],
  },
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true,
        modifyVars: {
          '@ant-prefix': 'ant',
          '@border-color-split': '#f0f0f0',
          '@primary-color': '#E23151',
          '@border-color-base': '#d9d9d9',
        },
      },
    },
  },
});
