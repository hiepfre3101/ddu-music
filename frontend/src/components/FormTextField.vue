<script setup>
import { useId } from 'vue';

defineProps({
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  error: { type: String, default: '' },
  autocomplete: { type: String, default: 'off' },
  hint: { type: String, default: '' },
});

const model = defineModel({ type: String, default: '' });
const inputId = useId();
</script>

<template>
  <div class="space-y-1">
    <label :for="inputId" class="block text-sm font-medium text-neutral-200">{{ label }}</label>
    <input
      :id="inputId"
      v-model="model"
      :type="type"
      :autocomplete="autocomplete"
      :aria-invalid="Boolean(error)"
      :aria-describedby="error || hint ? `${inputId}-msg` : undefined"
      class="block w-full rounded-lg border px-3 py-2.5 text-base outline-none focus:ring-2 focus:ring-brand"
      :class="error ? 'border-red-400' : 'border-neutral-600'"
    />
    <p v-if="error" :id="`${inputId}-msg`" class="text-sm text-red-400">{{ error }}</p>
    <p v-else-if="hint" :id="`${inputId}-msg`" class="text-sm text-neutral-400">{{ hint }}</p>
  </div>
</template>
