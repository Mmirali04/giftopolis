import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Адрес сайта на Vercel. При npm run dev список и фото берутся оттуда, из общей базы
const SITE = 'https://giftopolis.vercel.app';

// base: './' позволяет положить папку dist на любой хостинг, даже не в корень сайта
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { proxy: { '/api': { target: SITE, changeOrigin: true } } },
});
