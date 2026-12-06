<script setup>
import { ref, watch } from 'vue';
import { getUserProfile } from '@/api/userApi';
import FormErrorAlert from '@/components/FormErrorAlert.vue';
import PaginationNav from '@/components/PaginationNav.vue';
import TrackCard from '@/components/TrackCard.vue';
import UserProfileHeader from '@/components/UserProfileHeader.vue';

// SCR-N2-05 / FR-N2-07
const props = defineProps({
  id: { type: String, required: true },
});

const profile = ref(null);
const meta = ref({ totalPages: 0 });
const page = ref(1);
const errorMessage = ref('');

async function loadProfile() {
  errorMessage.value = '';
  try {
    const res = await getUserProfile(props.id, page.value);
    profile.value = res.data;
    meta.value = res.meta;
  } catch (error) {
    errorMessage.value = error.message;
  }
}

function applyFollow({ following, followerCount }) {
  profile.value = { ...profile.value, isFollowing: following, followerCount };
}

watch(
  () => props.id,
  () => {
    page.value = 1;
    loadProfile();
  },
  { immediate: true },
);
watch(page, loadProfile);
</script>

<template>
  <section class="mx-auto w-full max-w-2xl space-y-4">
    <FormErrorAlert :message="errorMessage" />
    <p v-if="!profile && !errorMessage" class="text-neutral-400">Đang tải...</p>
    <template v-if="profile">
      <UserProfileHeader :profile="profile" @follow-change="applyFollow" />
      <h2 class="text-lg font-semibold">Bản thu</h2>
      <p v-if="profile.tracks.length === 0" class="text-neutral-400">Chưa có bản thu nào.</p>
      <div class="space-y-2">
        <TrackCard v-for="track in profile.tracks" :key="track.id" :track="track" />
      </div>
      <PaginationNav v-model="page" :total-pages="meta.totalPages" />
    </template>
  </section>
</template>
