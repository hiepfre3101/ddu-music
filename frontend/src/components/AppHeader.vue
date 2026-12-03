<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <header class="border-b border-slate-200 bg-white">
    <div class="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
      <RouterLink to="/" class="text-lg font-bold text-indigo-600">DDU Music Hub</RouterLink>
      <nav class="flex gap-4 text-sm font-medium text-slate-600">
        <RouterLink to="/" class="hover:text-indigo-600">Khám phá</RouterLink>
      </nav>
    </div>
  </header>
</template>
