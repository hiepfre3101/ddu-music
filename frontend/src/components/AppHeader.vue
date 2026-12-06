<script setup>
import { computed, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { ROLE_LABELS } from '@/utils/roles';

// NFR-01: điện thoại (< 768 px) gom menu vào nút ☰, máy tính hiện menu ngang
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const isMenuOpen = ref(false);

const navLinks = computed(() => {
  if (!authStore.isAuthenticated) return [];
  const links = [
    { to: '/feed', label: 'Bảng tin' },
    { to: '/playlists', label: 'Playlist' },
  ];
  if (authStore.hasRole('member')) links.push({ to: '/upload', label: 'Tải lên' });
  if (authStore.hasAnyRole(['media', 'admin'])) {
    links.push({ to: '/moderation', label: 'Duyệt bài' });
  }
  return links;
});

// Đóng menu sau khi chuyển trang
watch(
  () => route.fullPath,
  () => {
    isMenuOpen.value = false;
  },
);

function logout() {
  authStore.logout();
  router.push({ name: 'home' });
}
</script>

<template>
  <header class="relative border-b border-slate-200 bg-white">
    <div class="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4">
      <RouterLink to="/" class="shrink-0 text-lg font-bold text-indigo-600"
        >DDU Music Hub</RouterLink
      >

      <template v-if="authStore.isAuthenticated">
        <button
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-slate-700 md:hidden"
          :aria-expanded="isMenuOpen"
          aria-controls="main-menu"
          aria-label="Mở menu"
          @click="isMenuOpen = !isMenuOpen"
        >
          {{ isMenuOpen ? '✕' : '☰' }}
        </button>
        <nav
          id="main-menu"
          :class="isMenuOpen ? 'flex' : 'hidden'"
          class="absolute inset-x-0 top-14 z-20 flex-col gap-1 border-b border-slate-200 bg-white px-4 py-3 text-sm shadow-md md:static md:flex md:flex-row md:items-center md:gap-3 md:border-0 md:p-0 md:shadow-none"
        >
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="rounded-lg px-2 py-2 font-medium text-slate-700 hover:text-indigo-600 md:p-0"
          >
            {{ link.label }}
          </RouterLink>
          <RouterLink
            :to="{ name: 'user-profile', params: { id: authStore.user.id } }"
            class="truncate rounded-lg px-2 py-2 text-slate-700 hover:text-indigo-600 md:max-w-48 md:p-0"
          >
            {{ authStore.user.displayName }}
            <span class="text-slate-400">· {{ ROLE_LABELS[authStore.user.role] }}</span>
          </RouterLink>
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-50 md:py-1.5"
            @click="logout"
          >
            Đăng xuất
          </button>
        </nav>
      </template>

      <nav v-else class="flex items-center gap-2 text-sm font-medium">
        <RouterLink to="/login" class="px-2 py-1.5 text-slate-700 hover:text-indigo-600">
          Đăng nhập
        </RouterLink>
        <RouterLink
          to="/register"
          class="rounded-lg bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700"
        >
          Đăng ký
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
