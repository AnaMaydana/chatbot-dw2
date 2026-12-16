<template>
  <header class="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
    <div class="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
      <div class="flex items-center gap-6 min-w-0">
        <router-link
          to="/"
          class="flex items-center gap-2 text-lg font-extrabold tracking-tight text-gray-900 hover:text-indigo-600 transition shrink-0"
        >
          <span class="h-8 w-8 rounded-lg bg-indigo-600 text-white inline-flex items-center justify-center text-sm font-bold">
            IA
          </span>
          <span class="truncate">Vue3 + Ollama</span>
        </router-link>

        <nav class="hidden sm:flex items-center gap-1 text-sm font-medium text-gray-600">
          <router-link
            to="/"
            class="px-3 py-2 rounded-lg hover:bg-gray-100 hover:text-indigo-600 transition"
            active-class="bg-indigo-50 text-indigo-700 font-semibold"
          >
            Inicio
          </router-link>
          <router-link
            to="/tool"
            class="px-3 py-2 rounded-lg hover:bg-gray-100 hover:text-indigo-600 transition"
            active-class="bg-indigo-50 text-indigo-700 font-semibold"
          >
            Herramientas
          </router-link>
          <router-link
            to="/about"
            class="px-3 py-2 rounded-lg hover:bg-gray-100 hover:text-indigo-600 transition"
            active-class="bg-indigo-50 text-indigo-700 font-semibold"
          >
            Acerca de
          </router-link>
        </nav>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
          @click="chatWidget.open()"
        >
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          <span>Asistente IA</span>
        </button>
        <slot></slot>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useChatWidgetStore } from '@/stores/chat'

const chatWidget = useChatWidgetStore()
</script>
