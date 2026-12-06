<script setup>
import { toMarkerPercent } from '@/utils/commentTimeline';
import { formatDuration } from '@/utils/formatTime';

// FR-N2-05: dấu mốc bình luận trên thanh tiến trình; bấm vào dấu thì tua tới mốc đó
defineProps({
  comments: { type: Array, required: true },
  durationSec: { type: Number, required: true },
});
const emit = defineEmits(['seek']);
</script>

<template>
  <div class="relative h-4 w-full" aria-label="Dấu mốc bình luận">
    <div class="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-slate-200" />
    <button
      v-for="comment in comments"
      :key="comment.id"
      type="button"
      class="absolute top-0 h-4 w-2 -translate-x-1/2 rounded-sm bg-amber-400 hover:bg-amber-600"
      :style="{ left: `${toMarkerPercent(comment.timestampSec, durationSec)}%` }"
      :title="`${formatDuration(comment.timestampSec)} · ${comment.author.displayName}: ${comment.content}`"
      :aria-label="`Tua tới ${formatDuration(comment.timestampSec)}`"
      @click="emit('seek', comment.timestampSec)"
    />
  </div>
</template>
