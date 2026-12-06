<script setup>
import { computed } from 'vue';
import PlayPauseIcon from '@/components/PlayPauseIcon.vue';
import { usePlayerStore } from '@/stores/playerStore';
import { formatDuration } from '@/utils/formatTime';

// Trình phát ở trang chi tiết; logic nằm trong useAudioPlayer (qua playerStore)
const props = defineProps({
  track: { type: Object, required: true },
});

const player = usePlayerStore();
const isCurrent = computed(() => player.currentTrack?.id === props.track.id);
const isPlaying = computed(() => isCurrent.value && player.isPlaying);
const position = computed(() => (isCurrent.value ? player.currentTime : 0));
const duration = computed(() => (isCurrent.value ? player.duration : props.track.durationSec));

function seekTo(event) {
  if (!isCurrent.value) player.load(props.track);
  player.seek(event.target.value);
}
</script>

<template>
  <div class="space-y-3 rounded-xl bg-elevated p-4">
    <div class="flex items-center gap-3">
      <button
        type="button"
        class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-xl text-white shadow-lg transition-transform hover:scale-105"
        :aria-label="isPlaying ? 'Tạm dừng' : 'Phát'"
        @click="player.toggle(track)"
      >
        <PlayPauseIcon :playing="isPlaying" />
      </button>
      <input
        type="range"
        class="flex-1 accent-brand"
        min="0"
        :max="duration"
        step="0.1"
        :value="position"
        aria-label="Tua"
        @input="seekTo"
      />
      <span class="w-24 shrink-0 text-right text-sm tabular-nums text-neutral-400">
        {{ formatDuration(position) }} / {{ formatDuration(duration) }}
      </span>
    </div>
    <label class="flex items-center gap-2 text-sm text-neutral-400">
      Âm lượng
      <input
        type="range"
        class="w-32 accent-brand"
        min="0"
        max="1"
        step="0.05"
        :value="player.volume"
        @input="player.setVolume($event.target.value)"
      />
    </label>
    <p v-if="isCurrent && player.error" class="text-sm text-red-400">{{ player.error }}</p>
  </div>
</template>
