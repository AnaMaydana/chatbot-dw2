<template>
  <footer class="border-t border-gray-200 bg-white text-gray-600">
    <div class="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
      <div class="flex items-center gap-2.5">
        <span class="h-7 w-7 rounded-lg bg-indigo-600 text-white inline-flex items-center justify-center text-xs font-bold">
          IA
        </span>
        <span class="font-semibold text-gray-900">Diseño Web II — Actividad 5</span>
      </div>
      <p class="text-xs sm:text-sm text-gray-500 text-center sm:text-right">
        Integración de IA local con Ollama en Vue 3 + Tailwind CSS · Ana Maydana
      </p>
    </div>
  </footer>
  <slot></slot>
</template>