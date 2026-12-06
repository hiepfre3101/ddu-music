<script setup>
import { ref } from 'vue';
import { followUser, unfollowUser } from '@/api/userApi';

// FR-N2-07
const props = defineProps({
  userId: { type: Number, required: true },
  isFollowing: { type: Boolean, required: true },
});
const emit = defineEmits(['change']); // { following, followerCount }

const isSending = ref(false);
const errorMessage = ref('');

async function toggleFollow() {
  isSending.value = true;
  errorMessage.value = '';
  try {
    const action = props.isFollowing ? unfollowUser : followUser;
    emit('change', (await action(props.userId)).data);
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isSending.value = false;
  }
}
</script>

<template>
  <span class="inline-flex items-center gap-2 text-sm">
    <button
      type="button"
      class="rounded-lg px-4 py-1.5 font-medium disabled:opacity-60"
      :class="
        isFollowing ? 'border border-neutral-600 text-neutral-200' : 'bg-brand-gradient text-white'
      "
      :disabled="isSending"
      @click="toggleFollow"
    >
      {{ isFollowing ? 'Đang theo dõi' : 'Theo dõi' }}
    </button>
    <span v-if="errorMessage" class="text-red-400">{{ errorMessage }}</span>
  </span>
</template>
