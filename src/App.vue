<script setup lang="ts">
import { onMounted } from 'vue'
import { useHead } from '@vueuse/head'
import OllamaChatWidget from '@/components/OllamaChatWidget.vue'
import { useThemeStore } from '@/stores/theme'

const themeStore = useThemeStore()

onMounted(() => {
  themeStore.initTheme()
})

useHead({
  title: 'Sitio Vue 3 + Tailwind CSS | Asistente IA Local con Ollama',
  meta: [
    {
      name: 'description',
      content: 'Integración de inteligencia artificial local con Ollama en Vue 3 y Tailwind CSS — Actividad 5 Diseño Web II',
    },
  ],
})
</script>

<template>
  <router-view />
  <OllamaChatWidget />
</template>
