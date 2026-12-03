<script setup>
import AppHeader from '@/components/AppHeader.vue';
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900">
    <AppHeader />
    <main class="mx-auto w-full max-w-5xl px-4 py-6">
      <RouterView />
    </main>
  </div>
</template>
