<script setup>
import { RouterLink, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { ROLE_LABELS } from '@/utils/roles';

const authStore = useAuthStore();
const router = useRouter();

function logout() {
  authStore.logout();
  router.push({ name: 'home' });
}
</script>

<template>
  <header class="border-b border-slate-200 bg-white">
    <div class="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4">
      <RouterLink to="/" class="shrink-0 text-lg font-bold text-indigo-600"
        >DDU Music Hub</RouterLink
      >

      <nav v-if="authStore.isAuthenticated" class="flex min-w-0 items-center gap-3 text-sm">
        <RouterLink to="/feed" class="font-medium text-slate-700 hover:text-indigo-600">
          Bảng tin
        </RouterLink>
        <RouterLink to="/playlists" class="font-medium text-slate-700 hover:text-indigo-600">
          Playlist
        </RouterLink>
        <RouterLink
          v-if="authStore.hasRole('member')"
          to="/upload"
          class="font-medium text-slate-700 hover:text-indigo-600"
        >
          Tải lên
        </RouterLink>
        <RouterLink
          v-if="authStore.hasAnyRole(['media', 'admin'])"
          to="/moderation"
          class="font-medium text-slate-700 hover:text-indigo-600"
        >
          Duyệt bài
        </RouterLink>
        <RouterLink
          :to="{ name: 'user-profile', params: { id: authStore.user.id } }"
          class="hidden truncate text-slate-700 hover:text-indigo-600 md:inline"
        >
          {{ authStore.user.displayName }}
          <span class="text-slate-400">· {{ ROLE_LABELS[authStore.user.role] }}</span>
        </RouterLink>
        <button
          type="button"
          class="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
          @click="logout"
        >
          Đăng xuất
        </button>
      </nav>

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
