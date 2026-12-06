<script setup>
import { computed } from 'vue';
import FollowButton from '@/components/FollowButton.vue';
import { useAuthStore } from '@/stores/authStore';
import { ROLE_LABELS } from '@/utils/roles';

// SCR-N2-05
const props = defineProps({
  profile: { type: Object, required: true },
});
const emit = defineEmits(['follow-change']);

const authStore = useAuthStore();
const canFollow = computed(
  () => authStore.isAuthenticated && authStore.user.id !== props.profile.id,
);
</script>

<template>
  <header class="space-y-2 rounded-xl bg-elevated p-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h1 class="text-3xl font-extrabold tracking-tight">{{ profile.displayName }}</h1>
        <p class="text-sm text-neutral-400">{{ ROLE_LABELS[profile.role] }}</p>
      </div>
      <FollowButton
        v-if="canFollow"
        :user-id="profile.id"
        :is-following="profile.isFollowing"
        @change="emit('follow-change', $event)"
      />
    </div>
    <p class="text-sm text-neutral-200">
      <strong>{{ profile.followerCount }}</strong> người theo dõi ·
      <strong>{{ profile.followingCount }}</strong> đang theo dõi
    </p>
    <p v-if="profile.bio" class="whitespace-pre-line text-neutral-400">{{ profile.bio }}</p>
  </header>
</template>
