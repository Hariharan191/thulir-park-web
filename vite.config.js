import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Set VITE_BASE=/repo-name/ when hosting under a sub-path (for example GitHub Pages).
  base: process.env.VITE_BASE || '/',
  server: {port: 5173, strictPort: true},
  test: {environment: 'jsdom', setupFiles: './src/test-setup.js', globals: true},
});
