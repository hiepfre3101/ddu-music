<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <section class="space-y-3 py-12 text-center">
    <h1 class="text-2xl font-semibold">Không tìm thấy trang</h1>
    <p class="text-slate-600">Trang bạn tìm không tồn tại hoặc đã bị xóa.</p>
    <RouterLink to="/" class="inline-block text-indigo-600 hover:underline">
      Về trang chủ
    </RouterLink>
  </section>
</template>
