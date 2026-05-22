import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { sharedAliases } from '../shared/vite-aliases.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: sharedAliases(__dirname),
  },
  server: {
    port: 5175,
    fs: { allow: ['..'] },
  },
});
