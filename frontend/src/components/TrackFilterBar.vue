<script setup>
import { GENRE_LABELS, INSTRUMENT_GROUP_LABELS, SORT_LABELS } from '@/utils/trackOptions';

// { genre, instrumentGroup, sort }; chuỗi rỗng = không lọc
const filters = defineModel({ type: Object, required: true });

function updateFilter(key, value) {
  filters.value = { ...filters.value, [key]: value };
}

const SELECTS = [
  { key: 'genre', label: 'Thể loại', options: GENRE_LABELS, allLabel: 'Tất cả thể loại' },
  {
    key: 'instrumentGroup',
    label: 'Nhóm nhạc cụ',
    options: INSTRUMENT_GROUP_LABELS,
    allLabel: 'Tất cả nhạc cụ',
  },
];
</script>

<template>
  <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
    <label v-for="select in SELECTS" :key="select.key" class="text-sm">
      <span class="sr-only">{{ select.label }}</span>
      <select
        :value="filters[select.key]"
        class="w-full rounded-lg border border-neutral-600 bg-highlight px-3 py-2"
        @change="updateFilter(select.key, $event.target.value)"
      >
        <option value="">{{ select.allLabel }}</option>
        <option v-for="(text, value) in select.options" :key="value" :value="value">
          {{ text }}
        </option>
      </select>
    </label>
    <label class="text-sm">
      <span class="sr-only">Sắp xếp</span>
      <select
        :value="filters.sort"
        class="w-full rounded-lg border border-neutral-600 bg-highlight px-3 py-2"
        @change="updateFilter('sort', $event.target.value)"
      >
        <option v-for="(text, value) in SORT_LABELS" :key="value" :value="value">
          {{ text }}
        </option>
      </select>
    </label>
  </div>
</template>
