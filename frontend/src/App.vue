<script setup>
import AppHeader from '@/components/AppHeader.vue';
import MiniPlayerBar from '@/components/MiniPlayerBar.vue';
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900">
    <AppHeader />
    <main class="mx-auto w-full max-w-5xl px-4 pt-6 pb-28">
      <RouterView />
    </main>
    <MiniPlayerBar />
  </div>
</template>
