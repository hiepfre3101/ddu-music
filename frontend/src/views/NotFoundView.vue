<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <section class="space-y-3 py-12 text-center">
    <h1 class="text-3xl font-extrabold tracking-tight">Không tìm thấy trang</h1>
    <p class="text-neutral-400">Trang bạn tìm không tồn tại hoặc đã bị xóa.</p>
    <RouterLink to="/" class="inline-block text-brand hover:underline"> Về trang chủ </RouterLink>
  </section>
</template>
