import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' позволяет положить папку dist на любой хостинг, даже не в корень сайта
export default defineConfig({
  base: './',
  plugins: [react()],
});
