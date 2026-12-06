<script setup>
// Icon SVG thay cho ký tự ▶ / ❚❚ (Windows hiển thị ▶ thành emoji)
defineProps({
  playing: { type: Boolean, default: false },
});
</script>

<template>
  <svg viewBox="0 0 24 24" class="h-1/2 w-1/2 fill-current" aria-hidden="true">
    <path v-if="playing" d="M6 5h4v14H6zM14 5h4v14h-4z" />
    <path
      v-else
      d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.98-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z"
    />
  </svg>
</template>
