<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { listTracks } from '@/api/trackApi';
import FormErrorAlert from '@/components/FormErrorAlert.vue';
import PaginationNav from '@/components/PaginationNav.vue';
import TrackCard from '@/components/TrackCard.vue';
import TrackFilterBar from '@/components/TrackFilterBar.vue';
import { readDiscoverQuery, toDiscoverQuery } from '@/utils/discoverQuery';

// SCR-N2-01 / FR-N2-02: bộ lọc và trang lưu trên URL để chia sẻ được
const route = useRoute();
const router = useRouter();

const tracks = ref([]);
const meta = ref({ page: 1, totalPages: 0, total: 0 });
const isLoading = ref(false);
const errorMessage = ref('');

const state = computed(() => readDiscoverQuery(route.query));
const filters = computed({
  get: () => state.value.filters,
  set: (next) => router.push({ query: toDiscoverQuery(next, 1) }),
});
const page = computed({
  get: () => state.value.page,
  set: (next) => router.push({ query: toDiscoverQuery(state.value.filters, next) }),
});

async function loadTracks() {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    const res = await listTracks({ ...state.value.filters, page: state.value.page });
    tracks.value = res.data;
    meta.value = res.meta;
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isLoading.value = false;
  }
}

watch(state, loadTracks, { immediate: true });
</script>

<template>
  <section class="space-y-4">
    <h1 class="text-3xl font-extrabold tracking-tight">Khám phá bản thu</h1>
    <TrackFilterBar v-model="filters" />
    <FormErrorAlert :message="errorMessage" />
    <p v-if="isLoading" class="text-neutral-400">Đang tải...</p>
    <p v-else-if="!errorMessage && tracks.length === 0" class="text-neutral-400">
      Chưa có bản thu nào phù hợp.
    </p>
    <div v-else class="space-y-2">
      <TrackCard v-for="track in tracks" :key="track.id" :track="track" />
    </div>
    <PaginationNav v-model="page" :total-pages="meta.totalPages" />
  </section>
</template>
