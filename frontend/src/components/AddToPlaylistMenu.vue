<script setup>
import { ref } from 'vue';
import { addPlaylistTrack, listMyPlaylists } from '@/api/playlistApi';

// SCR-N2-03: thêm bài đang xem vào một playlist của tôi
const props = defineProps({
  trackId: { type: Number, required: true },
});

const playlists = ref(null);
const selectedId = ref('');
const message = ref('');
const isError = ref(false);

async function openMenu() {
  if (playlists.value) return;
  try {
    playlists.value = (await listMyPlaylists()).data;
  } catch (error) {
    showMessage(error.message, true);
  }
}

function showMessage(text, error = false) {
  message.value = text;
  isError.value = error;
}

async function addToPlaylist() {
  if (!selectedId.value) return;
  try {
    const { data } = await addPlaylistTrack(selectedId.value, props.trackId);
    showMessage(`Đã thêm vào "${data.name}"`);
  } catch (error) {
    showMessage(error.message, true);
  }
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 text-sm">
    <select
      v-model="selectedId"
      class="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
      aria-label="Chọn playlist"
      @focus="openMenu"
      @pointerdown="openMenu"
    >
      <option value="">+ Thêm vào playlist...</option>
      <option v-for="playlist in playlists || []" :key="playlist.id" :value="playlist.id">
        {{ playlist.name }}
      </option>
    </select>
    <button
      type="button"
      class="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40"
      :disabled="!selectedId"
      @click="addToPlaylist"
    >
      Thêm
    </button>
    <span v-if="message" :class="isError ? 'text-red-600' : 'text-green-700'">{{ message }}</span>
  </div>
</template>
