<template>
  <div class="theme-page flex-1">
    <!-- Hero principal -->
    <section class="mx-auto max-w-screen-xl px-4 py-12 sm:px-6 lg:py-16 lg:px-8">
      <div class="lg:flex lg:items-center lg:justify-between gap-8">
        <div class="max-w-2xl">
          <span class="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold mb-4 theme-accent-badge">
            Diseño Web II · Actividad 5 · IA Local con Ollama
          </span>
          <h1 class="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl theme-text-primary">
            Sitio Web Moderno con
            <span class="theme-accent-text">Vue 3 + Tailwind CSS</span>
            e IA Local
          </h1>
          <p class="mt-4 text-base sm:text-lg leading-relaxed theme-text-secondary">
            Proyecto base adaptado con un widget de chat flotante conectado directamente a la API nativa de
            <strong class="theme-text-primary">Ollama</strong> (<code class="px-1.5 py-0.5 rounded theme-code">/api/chat</code>)
            ejecutándose de forma local en tu equipo.
          </p>
        </div>

        <div class="mt-8 flex flex-wrap gap-3 lg:mt-0 lg:flex-shrink-0">
          <button
            type="button"
            class="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold shadow-sm transition theme-accent-bg focus:outline-none"
            @click="chatWidget.open()"
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            Abrir Asistente IA
          </button>

          <router-link
            to="/about"
            class="inline-flex items-center justify-center rounded-xl border px-5 py-3 text-base font-semibold shadow-sm transition theme-btn-secondary"
          >
            Acerca del proyecto
          </router-link>
        </div>
      </div>
    </section>

    <!-- Tarjetas de características -->
    <section class="mx-auto max-w-screen-xl px-4 pb-12 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <article class="rounded-2xl p-6 shadow-sm border theme-surface">
          <div class="h-10 w-10 rounded-xl flex items-center justify-center mb-4 theme-accent-badge">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h2 class="text-lg font-bold theme-text-primary">API Nativa de Ollama</h2>
          <p class="mt-2 text-sm leading-relaxed theme-text-secondary">
            Comunicación directa mediante <code class="text-xs px-1 py-0.5 rounded theme-code">fetch</code> hacia
            <code class="text-xs px-1 py-0.5 rounded theme-code">Ollama local (/api/chat)</code> con respuestas en streaming y detección automática de modelos locales.
          </p>
        </article>

        <article class="rounded-2xl p-6 shadow-sm border theme-surface">
          <div class="h-10 w-10 rounded-xl flex items-center justify-center mb-4 theme-accent-badge">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h2 class="text-lg font-bold theme-text-primary">Estados de Carga y Error</h2>
          <p class="mt-2 text-sm leading-relaxed theme-text-secondary">
            Indicador animado de <strong class="theme-text-primary">“escribiendo...”</strong>, botón para detener la generación y avisos claros con reintento automático si Ollama no está en ejecución.
          </p>
        </article>

        <article class="rounded-2xl p-6 shadow-sm border theme-surface">
          <div class="h-10 w-10 rounded-xl flex items-center justify-center mb-4 theme-accent-badge">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
            </svg>
          </div>
          <h2 class="text-lg font-bold theme-text-primary">Temas y Usabilidad</h2>
          <p class="mt-2 text-sm leading-relaxed theme-text-secondary">
            Selector de apariencia en 3 modos (<strong class="theme-text-primary">Claro, Oscuro y Esmeralda</strong>), widget flotante responsive, historial persistente y selector de modelo local.
          </p>
        </article>
      </div>
    </section>

    <!-- Prueba rápida del asistente -->
    <section class="mx-auto max-w-screen-xl px-4 pb-16 sm:px-6 lg:px-8">
      <div class="rounded-2xl border p-6 sm:p-8 shadow-sm theme-surface">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 class="text-xl font-bold theme-text-primary">Prueba el Asistente del Sitio</h2>
            <p class="text-sm mt-1 theme-text-secondary">
              Haz clic en cualquiera de estas consultas para abrir el widget flotante y probar la respuesta del modelo local:
            </p>
          </div>
          <span class="inline-flex items-center self-start md:self-center rounded-lg px-3 py-1.5 text-xs font-mono theme-code">
            Modelo recomendado: qwen2.5:1.5b
          </span>
        </div>

        <div class="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            v-for="example in sampleQuestions"
            :key="example"
            type="button"
            class="text-left rounded-xl border px-4 py-3 text-sm font-medium transition theme-prompt-card"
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
  '¿Qué modelo de IA eres y dónde te ejecutas?',
  '¿Qué es la inteligencia artificial local y por qué usar Ollama?',
  '¿Cómo aporta la IA local al ODS 8 de crecimiento económico?',
]
</script>
