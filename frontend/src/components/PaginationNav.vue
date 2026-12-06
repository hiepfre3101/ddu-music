<script setup>
defineProps({
  totalPages: { type: Number, required: true },
});
const page = defineModel({ type: Number, required: true });
</script>

<template>
  <nav v-if="totalPages > 1" class="flex items-center justify-center gap-3 text-sm">
    <button
      type="button"
      class="rounded-lg border border-neutral-600 px-3 py-1.5 disabled:opacity-40"
      :disabled="page <= 1"
      @click="page -= 1"
    >
      Trang trước
    </button>
    <span>Trang {{ page }} / {{ totalPages }}</span>
    <button
      type="button"
      class="rounded-lg border border-neutral-600 px-3 py-1.5 disabled:opacity-40"
      :disabled="page >= totalPages"
      @click="page += 1"
    >
      Trang sau
    </button>
  </nav>
</template>
