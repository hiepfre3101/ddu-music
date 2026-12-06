<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { deleteTrack } from '@/api/trackApi';
import { usePlayerStore } from '@/stores/playerStore';

// FR-N2-09: chủ bài hoặc admin xóa bản thu; quyền kiểm tra ở view (canDeleteTrack) và ở backend
const props = defineProps({
  track: { type: Object, required: true },
});

const router = useRouter();
const player = usePlayerStore();
const isDeleting = ref(false);
const errorMessage = ref('');

async function confirmDelete() {
  const question = `Xóa bản thu "${props.track.title}"? File âm thanh, lượt thích và bình luận sẽ bị xóa vĩnh viễn.`;
  if (!window.confirm(question)) return;
  isDeleting.value = true;
  errorMessage.value = '';
  try {
    await deleteTrack(props.track.id);
    if (player.currentTrack?.id === props.track.id) player.unload();
    router.push({ name: 'home' });
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isDeleting.value = false;
  }
}
</script>

<template>
  <div class="inline-flex flex-col gap-1">
    <button
      type="button"
      :disabled="isDeleting"
      class="inline-flex items-center gap-2 rounded-full border border-red-500/60 px-4 py-1.5 text-sm font-bold text-red-400 transition hover:border-red-400 hover:bg-red-500/10 disabled:opacity-60"
      @click="confirmDelete"
    >
      <svg viewBox="0 0 24 24" class="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M9 3h6l1 2h4v2H4V5h4l1-2zm-3 6h12l-1 12H7L6 9zm4 2v8h2v-8h-2zm4 0v8h2v-8h-2z" />
      </svg>
      {{ isDeleting ? 'Đang xóa...' : 'Xóa bản thu' }}
    </button>
    <p v-if="errorMessage" class="text-sm text-red-400">{{ errorMessage }}</p>
  </div>
</template>
