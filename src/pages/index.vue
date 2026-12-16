<template>
  <div class="bg-gray-50 flex-1">
    <!-- Hero principal -->
    <section class="mx-auto max-w-screen-xl px-4 py-12 sm:px-6 lg:py-16 lg:px-8">
      <div class="lg:flex lg:items-center lg:justify-between gap-8">
        <div class="max-w-2xl">
          <span class="inline-flex items-center rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 mb-4">
            Diseño Web II · Actividad 5 · IA Local con Ollama
          </span>
          <h1 class="text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
            Sitio Web Moderno con
            <span class="text-indigo-600">Vue 3 + Tailwind CSS</span>
            e IA Local
          </h1>
          <p class="mt-4 text-base sm:text-lg text-gray-600 leading-relaxed">
            Proyecto base adaptado con un widget de chat flotante conectado directamente a la API nativa de
            <strong class="text-gray-900">Ollama</strong> (<code class="text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">/api/chat</code>)
            ejecutándose de forma local en tu equipo.
          </p>
        </div>

        <div class="mt-8 flex flex-wrap gap-3 lg:mt-0 lg:flex-shrink-0">
          <button
            type="button"
            class="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            @click="chatWidget.open()"
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            Abrir Asistente IA
          </button>

          <router-link
            to="/about"
            class="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-3 text-base font-semibold text-indigo-600 shadow-sm transition hover:bg-gray-50 hover:text-indigo-700"
          >
            Acerca del proyecto
          </router-link>
        </div>
      </div>
    </section>

    <!-- Tarjetas de características -->
    <section class="mx-auto max-w-screen-xl px-4 pb-12 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <article class="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
          <div class="h-10 w-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h2 class="text-lg font-bold text-gray-900">API Nativa de Ollama</h2>
          <p class="mt-2 text-sm text-gray-600 leading-relaxed">
            Comunicación directa mediante <code class="text-xs bg-gray-100 px-1 py-0.5 rounded">fetch</code> hacia
            <code class="text-xs bg-gray-100 px-1 py-0.5 rounded">http://localhost:11434/api/chat</code> con respuestas en streaming y detección automática de modelos locales.
          </p>
        </article>

        <article class="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
          <div class="h-10 w-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h2 class="text-lg font-bold text-gray-900">Estados de Carga y Error</h2>
          <p class="mt-2 text-sm text-gray-600 leading-relaxed">
            Indicador animado de <strong>“escribiendo...”</strong>, botón para detener la generación y avisos claros con reintento automático si Ollama no está en ejecución.
          </p>
        </article>

        <article class="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
          <div class="h-10 w-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
            </svg>
          </div>
          <h2 class="text-lg font-bold text-gray-900">Diseño Coherente y Usable</h2>
          <p class="mt-2 text-sm text-gray-600 leading-relaxed">
            Widget flotante responsive integrado en todo el sitio, con historial persistente de la sesión, selector de modelo y botón para limpiar la conversación.
          </p>
        </article>
      </div>
    </section>

    <!-- Prueba rápida del asistente -->
    <section class="mx-auto max-w-screen-xl px-4 pb-16 sm:px-6 lg:px-8">
      <div class="rounded-2xl bg-white border border-gray-200 p-6 sm:p-8 shadow-sm">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 class="text-xl font-bold text-gray-900">Prueba el Asistente del Sitio</h2>
            <p class="text-sm text-gray-600 mt-1">
              Haz clic en cualquiera de estas consultas para abrir el widget flotante y probar la respuesta del modelo local:
            </p>
          </div>
          <span class="inline-flex items-center self-start md:self-center rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-mono text-gray-700">
            Modelo recomendado: qwen2.5:1.5b
          </span>
        </div>

        <div class="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            v-for="example in sampleQuestions"
            :key="example"
            type="button"
            class="text-left rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-800 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 transition"
            @click="chatWidget.open(example)"
          >
            “{{ example }}”
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useChatWidgetStore } from '@/stores/chat'

const chatWidget = useChatWidgetStore()

const sampleQuestions = [
  '¿Qué es la inteligencia artificial local y por qué usar Ollama?',
  'Resume en 3 puntos las ventajas de Vue 3 con Tailwind CSS',
  '¿Cómo aporta la IA local al ODS 8 de crecimiento económico?',
]
</script>
