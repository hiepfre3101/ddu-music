<script setup>
import { ref, watch } from 'vue';
import { getFeed } from '@/api/userApi';
import FormErrorAlert from '@/components/FormErrorAlert.vue';
import PaginationNav from '@/components/PaginationNav.vue';
import TrackCard from '@/components/TrackCard.vue';

// SCR-N2-06 / FR-N2-08
const tracks = ref([]);
const meta = ref({ totalPages: 0 });
const page = ref(1);
const isLoading = ref(false);
const errorMessage = ref('');

async function loadFeed() {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    const res = await getFeed(page.value);
    tracks.value = res.data;
    meta.value = res.meta;
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isLoading.value = false;
  }
}

watch(page, loadFeed, { immediate: true });
</script>

<template>
  <div class="space-y-3">
    <FormErrorAlert :message="errorMessage" />
    <p v-if="isLoading" class="text-neutral-400">Đang tải...</p>
    <p v-else-if="!errorMessage && tracks.length === 0" class="text-neutral-400">
      Chưa có bản thu mới. Hãy theo dõi thêm thành viên CLB nhé!
    </p>
    <div class="space-y-2">
      <TrackCard v-for="track in tracks" :key="track.id" :track="track" />
    </div>
    <PaginationNav v-model="page" :total-pages="meta.totalPages" />
  </div>
</template>
