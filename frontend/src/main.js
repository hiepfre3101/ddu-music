import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { useAuthStore } from './stores/authStore';
import './style.css';

const app = createApp(App);
app.use(createPinia());

// Khôi phục phiên đăng nhập trước khi router chạy guard lần đầu
useAuthStore()
  .restoreSession()
  .finally(() => {
    app.use(router);
    app.mount('#app');
  });
