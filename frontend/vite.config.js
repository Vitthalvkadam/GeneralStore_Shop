import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The dev server forwards /api and /uploads to the Java backend, so no CORS fuss.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080',
      '/uploads': 'http://localhost:8080',
    },
  },
});
