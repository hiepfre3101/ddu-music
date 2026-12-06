<script setup>
defineProps({
  message: { type: String, default: '' },
});
</script>

<template>
  <p
    v-if="message"
    role="alert"
    class="rounded-lg border border-red-900 bg-red-950/60 px-3 py-2 text-sm text-red-300"
  >
    {{ message }}
  </p>
</template>
