<template>
  <footer class="border-t theme-surface">
    <div class="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
      <div class="flex items-center gap-2.5">
        <span class="h-7 w-7 rounded-lg theme-accent-bg inline-flex items-center justify-center text-xs font-bold">
          IA
        </span>
        <span class="font-semibold theme-text-primary">Diseño Web II — Actividad 5</span>
      </div>
      <p class="text-xs sm:text-sm theme-text-muted text-center sm:text-right">
        Integración de IA local con Ollama en Vue 3 + Tailwind CSS · Ana Maydana
      </p>
    </div>
  </footer>
  <slot></slot>
</template>
