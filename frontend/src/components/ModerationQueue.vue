<script setup>
import { onMounted, ref } from 'vue';
import { listModerationTracks, reviewTrack } from '@/api/moderationApi';
import FormErrorAlert from '@/components/FormErrorAlert.vue';
import { GENRE_LABELS, VISIBILITY_LABELS } from '@/utils/trackOptions';

const tracks = ref([]);
const isLoading = ref(true);
const errorMessage = ref('');
const busyTrackId = ref(null);

async function loadQueue() {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    const { data } = await listModerationTracks({ status: 'pending' });
    tracks.value = data;
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isLoading.value = false;
  }
}

async function decide(track, status) {
  busyTrackId.value = track.id;
  errorMessage.value = '';
  try {
    await reviewTrack(track.id, status);
    tracks.value = tracks.value.filter((item) => item.id !== track.id);
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    busyTrackId.value = null;
  }
}

onMounted(loadQueue);
</script>

<template>
  <div class="space-y-3">
    <FormErrorAlert :message="errorMessage" />
    <p v-if="isLoading" class="text-slate-600">Đang tải danh sách...</p>
    <p v-else-if="tracks.length === 0" class="text-slate-600">Không có bài nào đang chờ duyệt.</p>

    <article
      v-for="track in tracks"
      :key="track.id"
      class="space-y-2 rounded-xl bg-white p-4 shadow-sm"
    >
      <header>
        <h2 class="font-semibold">{{ track.title }}</h2>
        <p class="text-sm text-slate-600">
          {{ track.owner.displayName }} · {{ GENRE_LABELS[track.genre] }} ·
          {{ VISIBILITY_LABELS[track.visibility] }}
        </p>
      </header>
      <audio :src="track.audioUrl" controls preload="metadata" class="w-full" />
      <div class="flex gap-2">
        <button
          type="button"
          :disabled="busyTrackId === track.id"
          class="flex-1 rounded-lg bg-green-600 py-2 text-sm font-medium text-white disabled:opacity-60"
          @click="decide(track, 'approved')"
        >
          Duyệt
        </button>
        <button
          type="button"
          :disabled="busyTrackId === track.id"
          class="flex-1 rounded-lg bg-red-600 py-2 text-sm font-medium text-white disabled:opacity-60"
          @click="decide(track, 'rejected')"
        >
          Từ chối
        </button>
      </div>
    </article>
  </div>
</template>
