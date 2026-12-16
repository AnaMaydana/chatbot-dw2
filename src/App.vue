<script setup lang="ts">
import { useHead } from '@vueuse/head'
import OllamaChatWidget from '@/components/OllamaChatWidget.vue'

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
