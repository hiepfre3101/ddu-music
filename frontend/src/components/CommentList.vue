<script setup>
import { ref } from 'vue';
import { addComment, deleteComment } from '@/api/commentApi';
import { useAuthStore } from '@/stores/authStore';
import {
  MAX_COMMENT_LENGTH,
  canDeleteComment,
  validateCommentContent,
} from '@/utils/commentTimeline';
import { formatDuration } from '@/utils/formatTime';

// FR-N2-05: danh sách + form bình luận tại mốc thời gian đang nghe
const props = defineProps({
  trackId: { type: Number, required: true },
  comments: { type: Array, required: true },
  currentTimestamp: { type: Number, required: true }, // giây nguyên
});
const emit = defineEmits(['added', 'deleted', 'seek']);

const authStore = useAuthStore();
const content = ref('');
const errorMessage = ref('');
const isSending = ref(false);

async function submitComment() {
  errorMessage.value = validateCommentContent(content.value);
  if (errorMessage.value) return;
  isSending.value = true;
  try {
    const payload = { content: content.value.trim(), timestampSec: props.currentTimestamp };
    const { data } = await addComment(props.trackId, payload);
    content.value = '';
    emit('added', data);
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isSending.value = false;
  }
}

async function removeComment(comment) {
  errorMessage.value = '';
  try {
    await deleteComment(comment.id);
    emit('deleted', comment.id);
  } catch (error) {
    errorMessage.value = error.message;
  }
}
</script>

<template>
  <section class="space-y-3">
    <h2 class="text-lg font-semibold">Bình luận ({{ comments.length }})</h2>

    <form
      v-if="authStore.isAuthenticated"
      class="space-y-2"
      novalidate
      @submit.prevent="submitComment"
    >
      <textarea
        v-model="content"
        rows="2"
        :maxlength="MAX_COMMENT_LENGTH + 50"
        class="block w-full rounded-lg border border-neutral-600 px-3 py-2"
        placeholder="Viết bình luận tại mốc đang nghe..."
      />
      <div class="flex items-center justify-between gap-2 text-sm">
        <span class="text-neutral-400">Tại mốc {{ formatDuration(currentTimestamp) }}</span>
        <button
          type="submit"
          :disabled="isSending"
          class="rounded-full bg-brand-gradient px-4 py-1.5 font-bold text-white disabled:opacity-60"
        >
          Gửi
        </button>
      </div>
    </form>
    <p v-else class="text-sm text-neutral-400">Đăng nhập để bình luận.</p>
    <p v-if="errorMessage" class="text-sm text-red-400">{{ errorMessage }}</p>

    <ul class="space-y-2">
      <li v-for="comment in comments" :key="comment.id" class="rounded-lg bg-highlight p-3">
        <div class="flex items-center justify-between gap-2 text-sm">
          <span>
            <button
              type="button"
              class="font-mono text-brand hover:underline"
              @click="emit('seek', comment.timestampSec)"
            >
              {{ formatDuration(comment.timestampSec) }}
            </button>
            · <span class="font-medium">{{ comment.author.displayName }}</span>
          </span>
          <button
            v-if="canDeleteComment(authStore.user, comment)"
            type="button"
            class="text-neutral-400 hover:text-red-600"
            @click="removeComment(comment)"
          >
            Xóa
          </button>
        </div>
        <p class="mt-1 whitespace-pre-line text-neutral-200">{{ comment.content }}</p>
      </li>
    </ul>
  </section>
</template>
