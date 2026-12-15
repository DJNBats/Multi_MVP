// client/vite.config.js — só os TechLeads alteram.
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@core': fileURLToPath(new URL('./src/core', import.meta.url)) },
  },
  server: {
    // Em casa, /api vai para a API local: o browser vê um só endereço, como em produção.
    proxy: { '/api': 'http://localhost:4000' },
  },
});
