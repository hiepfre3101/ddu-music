<script setup>
import { ref } from 'vue';
import TrackUploadForm from '@/components/TrackUploadForm.vue';
import { STATUS_LABELS } from '@/utils/trackOptions';

const uploadedTrack = ref(null);
</script>

<template>
  <section class="mx-auto w-full max-w-lg space-y-4">
    <h1 class="text-3xl font-extrabold tracking-tight">Tải bản thu lên</h1>

    <div
      v-if="uploadedTrack"
      class="space-y-2 rounded-xl border border-green-900 bg-green-950/60 p-4 text-sm"
    >
      <p class="font-medium text-green-300">Đã tải lên "{{ uploadedTrack.title }}"</p>
      <p class="text-green-300">
        Trạng thái: {{ STATUS_LABELS[uploadedTrack.status] }} · Thời lượng:
        {{ uploadedTrack.durationSec }} giây
      </p>
      <audio :src="uploadedTrack.audioUrl" controls preload="metadata" class="w-full" />
      <button type="button" class="text-brand hover:underline" @click="uploadedTrack = null">
        Tải bài khác
      </button>
    </div>

    <TrackUploadForm v-else @uploaded="uploadedTrack = $event" />
  </section>
</template>
