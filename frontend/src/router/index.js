import { createRouter, createWebHistory } from 'vue-router';
import DiscoverView from '@/views/DiscoverView.vue';
import { useAuthStore } from '@/stores/authStore';
import { resolveRouteAccess } from './guards';

const routes = [
  { path: '/', name: 'home', component: DiscoverView, meta: { title: 'Khám phá' } }, // FR-N2-02
  {
    path: '/tracks/:id(\\d+)',
    name: 'track-detail',
    component: () => import('@/views/TrackDetailView.vue'),
    props: true,
    meta: { title: 'Chi tiết bản thu' }, // FR-N2-03
  },
  {
    path: '/playlists',
    name: 'playlists',
    component: () => import('@/views/PlaylistListView.vue'),
    meta: { requiresAuth: true, title: 'Playlist của tôi' }, // FR-N2-06
  },
  {
    path: '/playlists/:id(\\d+)',
    name: 'playlist-detail',
    component: () => import('@/views/PlaylistDetailView.vue'),
    props: true,
    meta: { title: 'Playlist' }, // FR-N2-06: playlist công khai ai cũng xem được
  },
  {
    path: '/users/:id(\\d+)',
    name: 'user-profile',
    component: () => import('@/views/UserProfileView.vue'),
    props: true,
    meta: { title: 'Hồ sơ' }, // FR-N2-07
  },
  {
    path: '/feed',
    name: 'feed',
    component: () => import('@/views/FeedView.vue'),
    meta: { requiresAuth: true, title: 'Bảng tin' }, // FR-N2-08
  },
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
