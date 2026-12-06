<script setup>
import { RouterLink } from 'vue-router';
import PlayPauseIcon from '@/components/PlayPauseIcon.vue';
import { usePlayerStore } from '@/stores/playerStore';
import { formatDuration } from '@/utils/formatTime';

// Cố định cuối màn hình, nhạc vẫn phát khi chuyển trang
const player = usePlayerStore();
</script>

<template>
  <div
    v-if="player.currentTrack"
    class="fixed inset-x-0 bottom-0 z-10 border-t border-neutral-900 bg-black"
  >
    <div class="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-2">
      <button
        type="button"
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105"
        :aria-label="player.isPlaying ? 'Tạm dừng' : 'Phát'"
        @click="player.toggle()"
      >
        <PlayPauseIcon :playing="player.isPlaying" />
      </button>
      <div class="min-w-0 flex-1">
        <RouterLink
          :to="{ name: 'track-detail', params: { id: player.currentTrack.id } }"
          class="block truncate text-sm font-semibold hover:underline"
        >
          {{ player.currentTrack.title }}
        </RouterLink>
        <input
          type="range"
          class="h-1 w-full cursor-pointer accent-brand"
          min="0"
          :max="player.duration"
          step="0.1"
          :value="player.currentTime"
          aria-label="Tua"
          @input="player.seek($event.target.value)"
        />
      </div>
      <span class="shrink-0 text-xs tabular-nums text-neutral-400">
        {{ formatDuration(player.currentTime) }} / {{ formatDuration(player.duration) }}
      </span>
    </div>
  </div>
</template>
