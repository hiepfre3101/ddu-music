<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { createPlaylist, listMyPlaylists } from '@/api/playlistApi';
import FormErrorAlert from '@/components/FormErrorAlert.vue';
import { MAX_PLAYLIST_NAME_LENGTH, validatePlaylistName } from '@/utils/playlistOrder';

// SCR-N2-04 / FR-N2-06: playlist của tôi
const playlists = ref([]);
const newName = ref('');
const newIsPublic = ref(false);
const errorMessage = ref('');
const isLoading = ref(true);

async function loadPlaylists() {
  try {
    playlists.value = (await listMyPlaylists()).data;
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isLoading.value = false;
  }
}

async function submitCreate() {
  errorMessage.value = validatePlaylistName(newName.value);
  if (errorMessage.value) return;
  try {
    const { data } = await createPlaylist({
      name: newName.value.trim(),
      isPublic: newIsPublic.value,
    });
    playlists.value = [data, ...playlists.value];
    newName.value = '';
  } catch (error) {
    errorMessage.value = error.message;
  }
}

onMounted(loadPlaylists);
</script>

<template>
  <section class="mx-auto w-full max-w-2xl space-y-4">
    <h1 class="text-2xl font-semibold">Playlist của tôi</h1>

    <form class="flex flex-wrap items-center gap-2" novalidate @submit.prevent="submitCreate">
      <input
        v-model="newName"
        :maxlength="MAX_PLAYLIST_NAME_LENGTH + 20"
        class="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2"
        placeholder="Tên playlist mới"
        aria-label="Tên playlist mới"
      />
      <label class="flex items-center gap-1 text-sm">
        <input v-model="newIsPublic" type="checkbox" /> Công khai
      </label>
      <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white">
        Tạo
      </button>
    </form>
    <FormErrorAlert :message="errorMessage" />

    <p v-if="isLoading" class="text-slate-500">Đang tải...</p>
    <p v-else-if="playlists.length === 0" class="text-slate-500">Bạn chưa có playlist nào.</p>
    <ul class="space-y-2">
      <li v-for="playlist in playlists" :key="playlist.id">
        <RouterLink
          :to="{ name: 'playlist-detail', params: { id: playlist.id } }"
          class="flex items-center justify-between rounded-xl bg-white p-3 shadow-sm hover:ring-1 hover:ring-indigo-200"
        >
          <span class="truncate font-medium">{{ playlist.name }}</span>
          <span class="shrink-0 text-sm text-slate-500">
            {{ playlist.trackCount }} bài · {{ playlist.isPublic ? 'Công khai' : 'Riêng tư' }}
          </span>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
