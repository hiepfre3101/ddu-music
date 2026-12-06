<script setup>
import AppHeader from '@/components/AppHeader.vue';
import MiniPlayerBar from '@/components/MiniPlayerBar.vue';
</script>

<template>
  <div class="min-h-screen bg-black text-white">
    <AppHeader />
    <div class="px-2 pb-24 md:px-3">
      <main
        class="mx-auto min-h-[calc(100vh-4rem)] w-full max-w-6xl rounded-lg bg-linear-to-b from-rose-950 via-navy/60 via-30% to-surface to-70% px-4 pt-6 pb-10 md:px-8"
      >
        <RouterView />
      </main>
    </div>
    <MiniPlayerBar />
  </div>
</template>
