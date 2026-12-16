<template>
  <div class="bg-gray-50 flex-1">
    <div class="mx-auto max-w-screen-xl px-4 py-12 sm:px-6 lg:py-16 lg:px-8">
      <div class="lg:flex lg:items-center lg:justify-between gap-6">
        <div>
          <h1 class="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Acerca de la Integración
          </h1>
          <p class="mt-2 text-base text-gray-600">
            Actividad 5 — Diseño Web II · Integración de IA local con Ollama en Vue 3 y Tailwind CSS.
          </p>
        </div>
        <div class="mt-6 flex flex-wrap gap-3 lg:mt-0 lg:flex-shrink-0">
          <router-link
            to="/"
            class="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
          >
            Volver al inicio
          </router-link>
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-indigo-600 shadow-sm hover:bg-gray-50 transition"
            @click="chatWidget.open()"
          >
            Abrir Asistente IA
          </button>
        </div>
      </div>

      <div class="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="rounded-2xl bg-white p-6 border border-gray-200 shadow-sm">
          <h2 class="text-lg font-bold text-gray-900">Proyecto Base (Opción C)</h2>
          <p class="mt-2 text-sm text-gray-600 leading-relaxed">
            Basado en <code class="text-xs bg-gray-100 px-1.5 py-0.5 rounded">vue3-tailwind3-website-starter</code>,
            al que se le creó desde cero el servicio <code class="text-xs bg-gray-100 px-1.5 py-0.5 rounded">src/services/ollama.ts</code>
            y el widget flotante <code class="text-xs bg-gray-100 px-1.5 py-0.5 rounded">src/components/OllamaChatWidget.vue</code>.
          </p>
        </div>

        <div class="rounded-2xl bg-white p-6 border border-gray-200 shadow-sm">
          <h2 class="text-lg font-bold text-gray-900">ODS 8: Trabajo Decente y Crecimiento Económico</h2>
          <p class="mt-2 text-sm text-gray-600 leading-relaxed">
            Ejecutar modelos de lenguaje locales con Ollama democratiza el acceso a herramientas de IA sin costos variables en la nube y fortalece competencias prácticas muy demandadas en desarrollo web moderno.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useChatWidgetStore } from '@/stores/chat'

const chatWidget = useChatWidgetStore()
</script>

<route lang="yaml">
meta:
  layout: about
</route>