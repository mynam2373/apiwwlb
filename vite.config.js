import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const projectDirectory = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root: resolve(projectDirectory, 'public'),
  plugins: [tailwindcss()],
  publicDir: false,
  server: {
    host: '127.0.0.1',
    proxy: {
      '/api': process.env.API_PROXY_TARGET || 'http://127.0.0.1:3000',
    },
  },
  build: {
    outDir: resolve(projectDirectory, 'dist'),
    emptyOutDir: true,
  },
});
