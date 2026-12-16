<template>
  <div class="theme-page flex-1">
    <div class="mx-auto max-w-screen-xl px-4 py-12 sm:px-6 lg:py-16 lg:px-8">
      <div class="lg:flex lg:items-center lg:justify-between gap-6">
        <div>
          <h1 class="text-3xl font-extrabold tracking-tight sm:text-4xl theme-text-primary">
            Herramientas y Diagnóstico
          </h1>
          <p class="mt-2 text-base theme-text-secondary">
            Prueba la conexión directa con el servicio local de Ollama y consulta los modelos disponibles.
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

      <div class="mt-10 rounded-2xl border p-6 shadow-sm theme-surface">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold theme-text-primary">Estado de Ollama Local</h2>
            <p class="text-xs mt-0.5 theme-text-muted">
              Endpoint: <code class="px-1.5 py-0.5 rounded theme-code">{{ baseUrl }}/api/tags</code>
              <span class="ml-1">(proxy hacia http://127.0.0.1:11434)</span>
            </p>
          </div>
          <button
            type="button"
            class="rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-50 theme-accent-bg"
            :disabled="checking"
            @click="checkOllama"
          >
            {{ checking ? 'Consultando...' : 'Verificar conexión' }}
          </button>
        </div>

        <div
          v-if="errorMsg"
          class="mt-4 rounded-xl border p-3 text-sm theme-error-box"
        >
          {{ errorMsg }}
        </div>

        <div v-else-if="models.length > 0" class="mt-4">
          <p class="text-sm font-medium mb-3 theme-success-text">
            Conectado correctamente a Ollama local. Modelos detectados ({{ models.length }}):
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div
              v-for="m in models"
              :key="m.name"
              class="rounded-xl border p-3.5 theme-surface-muted"
            >
              <p class="font-semibold text-sm truncate theme-text-primary">{{ m.name }}</p>
              <div class="mt-2 flex flex-wrap gap-1.5 text-xs theme-text-secondary">
                <span v-if="m.details?.family" class="rounded border px-2 py-0.5 theme-surface">
                  {{ m.details.family }}
                </span>
                <span v-if="m.details?.parameter_size" class="rounded border px-2 py-0.5 theme-surface">
                  {{ m.details.parameter_size }}
                </span>
                <span v-if="m.details?.quantization_level" class="rounded border px-2 py-0.5 theme-surface">
                  {{ m.details.quantization_level }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Vista de diagnóstico de Ollama local.
 * Verifica la disponibilidad del servicio mediante GET /api/tags
 * y muestra los metadatos (familia, tamaño y cuantización) de cada modelo.
 */
import { onMounted, ref } from 'vue'
import {
  OllamaModelInfo,
  getOllamaBaseUrl,
  listOllamaModels,
} from '@/services/ollama'
import { useChatWidgetStore } from '@/stores/chat'

const chatWidget = useChatWidgetStore()
const baseUrl = getOllamaBaseUrl()
const models = ref<OllamaModelInfo[]>([])
const checking = ref(false)
const errorMsg = ref('')

/** Consulta los modelos locales de Ollama y actualiza el estado visual. */
async function checkOllama() {
  checking.value = true
  errorMsg.value = ''
  try {
    models.value = await listOllamaModels()
  } catch (err: unknown) {
    models.value = []
    errorMsg.value =
      err instanceof Error ? err.message : 'No se pudo conectar con Ollama.'
  } finally {
    checking.value = false
  }
}

onMounted(() => {
  checkOllama()
})
</script>
