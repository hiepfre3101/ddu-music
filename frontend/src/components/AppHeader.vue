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
  <header class="sticky top-0 z-30 bg-black">
    <div class="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4">
      <RouterLink
        to="/"
        class="flex shrink-0 items-center gap-2 text-lg font-extrabold tracking-tight text-white"
      >
        <span
          class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gradient text-white"
          >♪</span
        >
        <span>DDU<span class="hidden sm:inline"> Music Hub</span></span>
      </RouterLink>

      <template v-if="authStore.isAuthenticated">
        <button
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-600 text-neutral-200 md:hidden"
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
          class="absolute inset-x-0 top-14 z-20 flex-col gap-1 border-b border-neutral-800 bg-black px-4 py-3 text-sm shadow-md md:static md:flex md:flex-row md:items-center md:gap-3 md:border-0 md:p-0 md:shadow-none"
        >
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="rounded-lg px-2 py-2 font-medium text-neutral-200 hover:text-white hover:underline md:p-0"
          >
            {{ link.label }}
          </RouterLink>
          <RouterLink
            :to="{ name: 'user-profile', params: { id: authStore.user.id } }"
            class="truncate rounded-lg px-2 py-2 text-neutral-200 hover:text-white hover:underline md:max-w-48 md:p-0"
          >
            {{ authStore.user.displayName }}
            <span class="text-neutral-500">· {{ ROLE_LABELS[authStore.user.role] }}</span>
          </RouterLink>
          <button
            type="button"
            class="rounded-lg border border-neutral-600 px-3 py-2 text-left font-medium text-neutral-200 hover:bg-highlight md:py-1.5"
            @click="logout"
          >
            Đăng xuất
          </button>
        </nav>
      </template>

      <nav v-else class="flex items-center gap-2 text-sm font-medium">
        <RouterLink
          to="/login"
          class="px-2 py-1.5 text-neutral-200 hover:text-white hover:underline"
        >
          Đăng nhập
        </RouterLink>
        <RouterLink
          to="/register"
          class="rounded-full bg-brand-gradient px-3 py-1.5 text-white hover:brightness-125 hover:scale-105"
        >
          Đăng ký
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
