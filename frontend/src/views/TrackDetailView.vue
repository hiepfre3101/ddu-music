<script setup>
import { ref, watch } from 'vue';
import { getTrack } from '@/api/trackApi';
import FormErrorAlert from '@/components/FormErrorAlert.vue';
import TrackPlayer from '@/components/TrackPlayer.vue';
import { formatDuration } from '@/utils/formatTime';
import { GENRE_LABELS, INSTRUMENT_GROUP_LABELS, STATUS_LABELS } from '@/utils/trackOptions';

// SCR-N2-03 / FR-N2-03
const props = defineProps({
  id: { type: String, required: true },
});

const track = ref(null);
const isLoading = ref(false);
const errorMessage = ref('');

async function loadTrack() {
  isLoading.value = true;
  errorMessage.value = '';
  track.value = null;
  try {
    track.value = (await getTrack(props.id)).data;
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isLoading.value = false;
  }
}

watch(() => props.id, loadTrack, { immediate: true });
</script>

<template>
  <section class="mx-auto w-full max-w-2xl space-y-4">
    <p v-if="isLoading" class="text-slate-500">Đang tải...</p>
    <FormErrorAlert :message="errorMessage" />

    <template v-if="track">
      <header class="space-y-1">
        <h1 class="text-2xl font-semibold">{{ track.title }}</h1>
        <p class="text-sm text-slate-600">
          {{ track.owner.displayName }} · {{ GENRE_LABELS[track.genre] }} ·
          {{ INSTRUMENT_GROUP_LABELS[track.instrumentGroup] }} ·
          {{ formatDuration(track.durationSec) }}
        </p>
        <p class="text-sm text-slate-500">
          {{ track.playCount }} lượt nghe
          <span v-if="track.status !== 'approved'"> · {{ STATUS_LABELS[track.status] }}</span>
        </p>
      </header>
      <TrackPlayer :track="track" />
      <p v-if="track.description" class="whitespace-pre-line text-slate-700">
        {{ track.description }}
      </p>
    </template>
  </section>
</template>
