<template>
  <div class="bg-gray-50 flex-1">
    <div class="mx-auto max-w-screen-xl px-4 py-12 sm:px-6 lg:py-16 lg:px-8">
      <div class="lg:flex lg:items-center lg:justify-between gap-6">
        <div>
          <h1 class="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Herramientas y Diagnóstico
          </h1>
          <p class="mt-2 text-base text-gray-600">
            Prueba la conexión directa con el servicio local de Ollama y consulta los modelos disponibles.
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

      <div class="mt-10 rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold text-gray-900">Estado de Ollama Local</h2>
            <p class="text-xs text-gray-500 mt-0.5">
              Endpoint: <code class="bg-gray-100 px-1.5 py-0.5 rounded">{{ baseUrl }}/api/tags</code>
            </p>
          </div>
          <button
            type="button"
            class="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-50"
            :disabled="checking"
            @click="checkOllama"
          >
            {{ checking ? 'Consultando...' : 'Verificar conexión' }}
          </button>
        </div>

        <div
          v-if="errorMsg"
          class="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {{ errorMsg }}
        </div>

        <div v-else-if="models.length > 0" class="mt-4">
          <p class="text-sm font-medium text-emerald-700 mb-3">
            Conectado correctamente. Modelos detectados ({{ models.length }}):
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div
              v-for="m in models"
              :key="m.name"
              class="rounded-xl border border-gray-200 bg-gray-50 p-3.5"
            >
              <p class="font-semibold text-sm text-gray-900 truncate">{{ m.name }}</p>
              <div class="mt-2 flex flex-wrap gap-1.5 text-xs text-gray-600">
                <span v-if="m.details?.family" class="rounded bg-white border border-gray-200 px-2 py-0.5">
                  {{ m.details.family }}
                </span>
                <span v-if="m.details?.parameter_size" class="rounded bg-white border border-gray-200 px-2 py-0.5">
                  {{ m.details.parameter_size }}
                </span>
                <span v-if="m.details?.quantization_level" class="rounded bg-white border border-gray-200 px-2 py-0.5">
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
