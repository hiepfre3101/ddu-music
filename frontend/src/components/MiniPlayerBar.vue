<script setup>
import { RouterLink } from 'vue-router';
import { usePlayerStore } from '@/stores/playerStore';
import { formatDuration } from '@/utils/formatTime';

// Cố định cuối màn hình, nhạc vẫn phát khi chuyển trang
const player = usePlayerStore();
</script>

<template>
  <div
    v-if="player.currentTrack"
    class="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 backdrop-blur"
  >
    <div class="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-2">
      <button
        type="button"
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white"
        :aria-label="player.isPlaying ? 'Tạm dừng' : 'Phát'"
        @click="player.toggle()"
      >
        {{ player.isPlaying ? '❚❚' : '▶' }}
      </button>
      <div class="min-w-0 flex-1">
        <RouterLink
          :to="{ name: 'track-detail', params: { id: player.currentTrack.id } }"
          class="block truncate text-sm font-medium hover:text-indigo-600"
        >
          {{ player.currentTrack.title }}
        </RouterLink>
        <input
          type="range"
          class="w-full accent-indigo-600"
          min="0"
          :max="player.duration"
          step="0.1"
          :value="player.currentTime"
          aria-label="Tua"
          @input="player.seek($event.target.value)"
        />
      </div>
      <span class="shrink-0 text-xs tabular-nums text-slate-600">
        {{ formatDuration(player.currentTime) }} / {{ formatDuration(player.duration) }}
      </span>
    </div>
  </div>
</template>
