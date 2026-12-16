import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: {
    // Les appels du front vers /api sont transmis au back.
    // Avec Docker, API_URL vaut http://back:3000 (voir docker-compose.yml).
    proxy: { '/api': process.env.API_URL ?? 'http://localhost:3000' },
  },
});
