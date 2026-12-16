<template>
  <header class="sticky top-0 z-30 border-b backdrop-blur theme-header">
    <div class="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
      <div class="flex items-center gap-6 min-w-0">
        <router-link
          to="/"
          class="flex items-center gap-2 text-lg font-extrabold tracking-tight theme-text-primary transition shrink-0"
        >
          <span class="h-8 w-8 rounded-lg theme-accent-bg inline-flex items-center justify-center text-sm font-bold shadow-sm">
            IA
          </span>
          <span class="truncate">Vue3 + Ollama</span>
        </router-link>

        <nav class="hidden sm:flex items-center gap-1 text-sm font-medium">
          <router-link
            to="/"
            class="px-3 py-2 rounded-lg transition theme-nav-link"
          >
            Inicio
          </router-link>
          <router-link
            to="/tool"
            class="px-3 py-2 rounded-lg transition theme-nav-link"
          >
            Herramientas
          </router-link>
          <router-link
            to="/about"
            class="px-3 py-2 rounded-lg transition theme-nav-link"
          >
            Acerca de
          </router-link>
        </nav>
      </div>

      <div class="flex items-center gap-2 sm:gap-3 shrink-0">
        <!-- Selector de tema: Claro, Oscuro y Esmeralda -->
        <div
          role="group"
          aria-label="Cambiar tema de color"
          class="inline-flex items-center rounded-xl border p-1 gap-0.5 theme-surface-muted"
        >
          <button
            v-for="option in THEME_OPTIONS"
            :key="option.id"
            type="button"
            :title="option.description"
            :aria-label="option.description"
            :aria-pressed="themeStore.currentTheme === option.id"
            class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition"
            :class="
              themeStore.currentTheme === option.id
                ? 'theme-accent-bg shadow-sm'
                : 'theme-text-secondary hover:opacity-80'
            "
            @click="themeStore.setTheme(option.id)"
          >
            <!-- Sol: Claro -->
            <svg
              v-if="option.id === 'light'"
              class="h-3.5 w-3.5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <!-- Luna: Oscuro -->
            <svg
              v-else-if="option.id === 'dark'"
              class="h-3.5 w-3.5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
            <!-- Paleta / Hoja: Esmeralda -->
            <svg
              v-else
              class="h-3.5 w-3.5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
            <span class="hidden md:inline">{{ option.label }}</span>
          </button>
        </div>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold shadow-sm transition theme-accent-bg"
          @click="chatWidget.open()"
        >
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          <span class="hidden sm:inline">Asistente IA</span>
        </button>
        <slot></slot>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
/**
 * Encabezado global de navegación.
 * Incluye enlaces a las vistas principales, el selector de 3 temas de color
 * (Claro, Oscuro y Esmeralda) y acceso directo al asistente local de IA.
 */
import { useChatWidgetStore } from '@/stores/chat'
import { THEME_OPTIONS, useThemeStore } from '@/stores/theme'

const chatWidget = useChatWidgetStore()
const themeStore = useThemeStore()
</script>
