<script setup>
import { ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { likeTrack, unlikeTrack } from '@/api/trackApi';
import { useAuthStore } from '@/stores/authStore';

// FR-N2-04
const props = defineProps({
  track: { type: Object, required: true },
});
const emit = defineEmits(['change']); // { likedByMe, likeCount }

const authStore = useAuthStore();
const route = useRoute();
const isSending = ref(false);
const errorMessage = ref('');

async function toggleLike() {
  isSending.value = true;
  errorMessage.value = '';
  try {
    const action = props.track.likedByMe ? unlikeTrack : likeTrack;
    const { data } = await action(props.track.id);
    emit('change', { likedByMe: data.liked, likeCount: data.likeCount });
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isSending.value = false;
  }
}
</script>

<template>
  <div class="flex items-center gap-2 text-sm">
    <button
      v-if="authStore.isAuthenticated"
      type="button"
      class="rounded-lg border px-3 py-1.5 font-medium disabled:opacity-60"
      :class="
        track.likedByMe
          ? 'border-pink-300 bg-pink-50 text-pink-700'
          : 'border-neutral-600 text-neutral-200'
      "
      :aria-pressed="track.likedByMe"
      :disabled="isSending"
      @click="toggleLike"
    >
      {{ track.likedByMe ? '♥ Đã thích' : '♡ Thích' }} · {{ track.likeCount }}
    </button>
    <RouterLink
      v-else
      :to="{ name: 'login', query: { redirect: route.fullPath } }"
      class="text-neutral-400 hover:text-white hover:underline"
    >
      ♡ {{ track.likeCount }} · Đăng nhập để thích
    </RouterLink>
    <span v-if="errorMessage" class="text-red-400">{{ errorMessage }}</span>
  </div>
</template>
