<template>
  <div class="theme-page flex-1">
    <div class="mx-auto max-w-screen-xl px-4 py-12 sm:px-6 lg:py-16 lg:px-8">
      <div class="lg:flex lg:items-center lg:justify-between gap-6">
        <div>
          <h1 class="text-3xl font-extrabold tracking-tight sm:text-4xl theme-text-primary">
            Acerca de la Integración
          </h1>
          <p class="mt-2 text-base theme-text-secondary">
            Actividad 5 — Diseño Web II · Integración de IA local con Ollama en Vue 3 y Tailwind CSS.
          </p>
        </div>
        <div class="mt-6 flex flex-wrap gap-3 lg:mt-0 lg:flex-shrink-0">
          <router-link
            to="/"
            class="inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm transition theme-accent-bg"
          >
            Volver al inicio
          </router-link>
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-xl border px-5 py-2.5 text-sm font-semibold shadow-sm transition theme-btn-secondary"
            @click="chatWidget.open()"
          >
            Abrir Asistente IA
          </button>
        </div>
      </div>

      <div class="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="rounded-2xl p-6 border shadow-sm theme-surface">
          <h2 class="text-lg font-bold theme-text-primary">Proyecto Base (Opción C)</h2>
          <p class="mt-2 text-sm leading-relaxed theme-text-secondary">
            Basado en <code class="text-xs px-1.5 py-0.5 rounded theme-code">vue3-tailwind3-website-starter</code>,
            al que se le creó desde cero el servicio <code class="text-xs px-1.5 py-0.5 rounded theme-code">src/services/ollama.ts</code>
            y el widget flotante <code class="text-xs px-1.5 py-0.5 rounded theme-code">src/components/OllamaChatWidget.vue</code>.
          </p>
        </div>

        <div class="rounded-2xl p-6 border shadow-sm theme-surface">
          <h2 class="text-lg font-bold theme-text-primary">ODS 8: Trabajo Decente y Crecimiento Económico</h2>
          <p class="mt-2 text-sm leading-relaxed theme-text-secondary">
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
