<script setup>
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { usePlayerStore } from '@/stores/playerStore';
import { formatDuration } from '@/utils/formatTime';
import { GENRE_LABELS, INSTRUMENT_GROUP_LABELS } from '@/utils/trackOptions';

const props = defineProps({
  track: { type: Object, required: true },
});

const player = usePlayerStore();
const isActive = computed(() => player.currentTrack?.id === props.track.id && player.isPlaying);
</script>

<template>
  <article class="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
    <button
      type="button"
      class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white"
      :aria-label="isActive ? 'Tạm dừng' : 'Phát'"
      @click="player.toggle(track)"
    >
      {{ isActive ? '❚❚' : '▶' }}
    </button>
    <div class="min-w-0 flex-1">
      <RouterLink
        :to="{ name: 'track-detail', params: { id: track.id } }"
        class="block truncate font-medium hover:text-indigo-600"
      >
        {{ track.title }}
      </RouterLink>
      <p class="truncate text-sm text-slate-500">
        <RouterLink
          :to="{ name: 'user-profile', params: { id: track.owner.id } }"
          class="hover:text-indigo-600"
          >{{ track.owner.displayName }}</RouterLink
        >
        · {{ GENRE_LABELS[track.genre] }} ·
        {{ INSTRUMENT_GROUP_LABELS[track.instrumentGroup] }}
      </p>
    </div>
    <div class="shrink-0 text-right text-xs text-slate-500">
      <p>{{ formatDuration(track.durationSec) }}</p>
      <p>{{ track.playCount }} lượt nghe</p>
    </div>
  </article>
</template>
