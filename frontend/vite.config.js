import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

// Backend Express chạy ở cổng 3000; khi dev, Vite chuyển tiếp /api sang đó nên không cần CORS.
const API_PROXY_TARGET = process.env.API_PROXY_TARGET || 'http://localhost:3000';

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    // /uploads: file âm thanh khi backend dùng STORAGE_DRIVER=local
    // xfwd: gửi kèm X-Forwarded-For để backend lấy đúng IP khách khi đếm lượt nghe
    proxy: {
      '/api': { target: API_PROXY_TARGET, xfwd: true },
      '/uploads': API_PROXY_TARGET,
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
});
