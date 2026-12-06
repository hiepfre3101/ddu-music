<script setup>
import { useId } from 'vue';

defineProps({
  label: { type: String, required: true },
  options: { type: Object, required: true }, // { value: 'Nhãn hiển thị' }
  placeholder: { type: String, default: '-- Chọn --' },
  error: { type: String, default: '' },
});

const model = defineModel({ type: String, default: '' });
const selectId = useId();
</script>

<template>
  <div class="space-y-1">
    <label :for="selectId" class="block text-sm font-medium text-neutral-200">{{ label }}</label>
    <select
      :id="selectId"
      v-model="model"
      :aria-invalid="Boolean(error)"
      class="block w-full rounded-lg border bg-highlight px-3 py-2.5 text-base"
      :class="error ? 'border-red-400' : 'border-neutral-600'"
    >
      <option value="" disabled>{{ placeholder }}</option>
      <option v-for="(text, value) in options" :key="value" :value="value">{{ text }}</option>
    </select>
    <p v-if="error" class="text-sm text-red-400">{{ error }}</p>
  </div>
</template>
