import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import { useAuthStore } from '@/stores/authStore';
import { resolveRouteAccess } from './guards';

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { guestOnly: true, title: 'Đăng nhập' },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { guestOnly: true, title: 'Đăng ký' },
  },
  {
    path: '/upload',
    name: 'track-upload',
    component: () => import('@/views/TrackUploadView.vue'),
    meta: { minRole: 'member', title: 'Tải bản thu lên' }, // FR-N2-01
  },
  {
    path: '/moderation',
    name: 'moderation',
    component: () => import('@/views/ModerationView.vue'),
    meta: { roles: ['media', 'admin'], title: 'Duyệt bài' }, // FR-N2-10
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => resolveRouteAccess(to, useAuthStore()));

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · DDU Music Hub` : 'DDU Music Hub';
});

export default router;
