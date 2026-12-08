import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The backend allows CORS from http://localhost:5173 and http://localhost:3000
// (app.cors.allowed-origins), so the dev server must run on one of those ports.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
