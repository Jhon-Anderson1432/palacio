<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  restaurarIdiomaDesdeStorage()
})
</script>

<template>
  <NuxtLoadingIndicator color="#D4AF37" :height="3" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>