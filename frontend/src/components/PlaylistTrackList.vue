<script setup>
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import PlayPauseIcon from '@/components/PlayPauseIcon.vue';
import { usePlayerStore } from '@/stores/playerStore';
import { formatDuration } from '@/utils/formatTime';
import { moveItem } from '@/utils/playlistOrder';

// Danh sách bài trong playlist; chủ playlist kéo thả (hoặc bấm ↑ ↓) để sắp xếp
const props = defineProps({
  tracks: { type: Array, required: true },
  editable: { type: Boolean, default: false },
});
const emit = defineEmits(['reorder', 'remove']); // reorder: mảng trackId theo thứ tự mới

const player = usePlayerStore();
const dragIndex = ref(null);

function moveTrack(from, to) {
  const next = moveItem(props.tracks, from, to);
  if (next.some((track, index) => track.id !== props.tracks[index].id)) {
    emit(
      'reorder',
      next.map((track) => track.id),
    );
  }
}

function dropOn(index) {
  if (dragIndex.value !== null) moveTrack(dragIndex.value, index);
  dragIndex.value = null;
}
</script>

<template>
  <ol class="space-y-2">
    <li
      v-for="(track, index) in tracks"
      :key="track.id"
      class="flex items-center gap-2 rounded-xl bg-elevated p-3"
      :draggable="editable"
      @dragstart="dragIndex = index"
      @dragover.prevent
      @drop="dropOn(index)"
    >
      <span class="w-6 shrink-0 text-center text-sm text-neutral-500">{{ index + 1 }}</span>
      <button
        type="button"
        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white"
        aria-label="Phát"
        @click="player.play(track)"
      >
        <PlayPauseIcon />
      </button>
      <RouterLink
        :to="{ name: 'track-detail', params: { id: track.id } }"
        class="min-w-0 flex-1 truncate hover:text-white hover:underline"
      >
        {{ track.title }}
        <span class="text-sm text-neutral-400">· {{ track.owner.displayName }}</span>
      </RouterLink>
      <span class="hidden shrink-0 text-xs text-neutral-400 sm:inline">{{
        formatDuration(track.durationSec)
      }}</span>
      <template v-if="editable">
        <button
          type="button"
          class="px-2 py-1 disabled:opacity-30"
          :disabled="index === 0"
          aria-label="Lên"
          @click="moveTrack(index, index - 1)"
        >
          ↑
        </button>
        <button
          type="button"
          class="px-2 py-1 disabled:opacity-30"
          :disabled="index === tracks.length - 1"
          aria-label="Xuống"
          @click="moveTrack(index, index + 1)"
        >
          ↓
        </button>
        <button
          type="button"
          class="px-2 py-1 text-neutral-400 hover:text-red-600"
          @click="emit('remove', track.id)"
        >
          Bớt
        </button>
      </template>
    </li>
  </ol>
</template>
