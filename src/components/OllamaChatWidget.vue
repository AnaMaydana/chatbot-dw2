<template>
  <div class="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
    <!-- Panel flotante del chat -->
    <transition
      enter-active-class="transition ease-out duration-200"
      enter-from-class="opacity-0 translate-y-3 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition ease-in duration-150"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-3 scale-95"
    >
      <section
        v-if="widgetStore.isOpen"
        aria-label="Asistente de IA local con Ollama"
        class="mb-3 flex flex-col w-[calc(100vw-2rem)] sm:w-[400px] md:w-[430px] h-[min(78vh,600px)] rounded-2xl bg-white shadow-2xl border border-gray-200 overflow-hidden"
      >
        <!-- Encabezado -->
        <header class="bg-indigo-600 text-white px-4 py-3 shrink-0">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <svg class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <div class="min-w-0">
                <h3 class="text-sm font-bold leading-tight truncate">
                  Asistente IA Local
                </h3>
                <div class="flex items-center gap-1.5 text-xs text-indigo-100 mt-0.5">
                  <span
                    class="inline-block h-2 w-2 rounded-full"
                    :class="statusDotClass"
                  ></span>
                  <span class="truncate">{{ statusLabel }}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-1 shrink-0">
              <button
                type="button"
                class="p-1.5 rounded-lg text-indigo-100 hover:bg-white/15 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                :disabled="messages.length === 0 || isLoading"
                title="Limpiar conversación"
                aria-label="Limpiar conversación"
                @click="clearConversation"
              >
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>

              <button
                type="button"
                class="p-1.5 rounded-lg text-indigo-100 hover:bg-white/15 hover:text-white transition"
                title="Cerrar asistente"
                aria-label="Cerrar asistente"
                @click="widgetStore.close()"
              >
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Barra de selección de modelo -->
          <div class="mt-2.5 flex items-center gap-2">
            <label for="ollama-model-select" class="text-[11px] font-medium text-indigo-100 shrink-0">
              Modelo:
            </label>
            <select
              id="ollama-model-select"
              v-model="selectedModel"
              :disabled="isCheckingModels || availableModels.length === 0"
              class="flex-1 min-w-0 rounded-lg bg-indigo-700/80 border border-indigo-400/40 text-xs text-white py-1 px-2 focus:outline-none focus:ring-2 focus:ring-white/60 disabled:opacity-60"
            >
              <option v-if="isCheckingModels" value="">Cargando modelos...</option>
              <option v-else-if="availableModels.length === 0" value="">
                Sin modelos detectados
              </option>
              <option
                v-for="m in availableModels"
                :key="m.name"
                :value="m.name"
                class="text-gray-900 bg-white"
              >
                {{ m.name }}{{ m.details?.parameter_size ? ` (${m.details.parameter_size})` : '' }}
              </option>
            </select>

            <button
              type="button"
              class="p-1.5 rounded-lg bg-indigo-700/80 hover:bg-indigo-800 text-indigo-100 hover:text-white transition shrink-0"
              title="Actualizar modelos de Ollama"
              aria-label="Actualizar modelos de Ollama"
              :disabled="isCheckingModels"
              @click="loadModels"
            >
              <svg
                class="h-3.5 w-3.5"
                :class="{ 'animate-spin': isCheckingModels }"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </header>

        <!-- Área de mensajes -->
        <div
          ref="messagesContainer"
          class="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-3"
        >
          <!-- Banner de error si Ollama no responde -->
          <div
            v-if="errorMessage"
            role="alert"
            class="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 space-y-2"
          >
            <div class="flex items-start gap-2">
              <svg class="h-4 w-4 text-red-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
              <p class="leading-relaxed">{{ errorMessage }}</p>
            </div>
            <div class="flex items-center justify-between gap-2 pt-1">
              <span class="text-[11px] text-red-700 font-mono">ollama serve</span>
              <button
                type="button"
                class="rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700 transition"
                @click="loadModels"
              >
                Reintentar conexión
              </button>
            </div>
          </div>

          <!-- Estado vacío / Bienvenida -->
          <div
            v-if="messages.length === 0 && !isLoading"
            class="flex flex-col items-center justify-center text-center py-4 px-2"
          >
            <div class="h-12 w-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
              <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h4 class="text-sm font-bold text-gray-900">
              ¡Hola! Soy tu asistente local con Ollama
            </h4>
            <p class="text-xs text-gray-500 mt-1 max-w-xs leading-relaxed">
              Ejecuto modelos de IA directamente en tu equipo sin depender de la nube. Escribe una consulta o prueba una sugerencia:
            </p>

            <div class="mt-4 w-full space-y-2">
              <button
                v-for="suggestion in quickPrompts"
                :key="suggestion"
                type="button"
                class="w-full text-left text-xs font-medium text-gray-700 bg-white hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 border border-gray-200 rounded-xl px-3 py-2.5 transition shadow-sm"
                @click="sendQuickPrompt(suggestion)"
              >
                {{ suggestion }}
              </button>
            </div>
          </div>

          <!-- Historial de mensajes -->
          <div
            v-for="msg in messages"
            :key="msg.id"
            class="flex flex-col"
            :class="msg.role === 'user' ? 'items-end' : 'items-start'"
          >
            <div
              class="max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm whitespace-pre-wrap break-words"
              :class="
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-sm'
                  : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm'
              "
            >
              <div
                class="text-[10px] font-semibold uppercase tracking-wide mb-1"
                :class="msg.role === 'user' ? 'text-indigo-200' : 'text-indigo-600'"
              >
                {{ msg.role === 'user' ? 'Tú' : 'Asistente IA' }}
              </div>
              <div>{{ msg.content }}</div>
            </div>
            <span class="text-[10px] text-gray-400 mt-1 px-1">
              {{ msg.timestamp }}
            </span>
          </div>

          <!-- Respuesta en curso / Indicador "Escribiendo..." -->
          <div v-if="isLoading" class="flex flex-col items-start">
            <div class="max-w-[88%] rounded-2xl rounded-bl-sm bg-white text-gray-800 border border-gray-200 px-3.5 py-2.5 text-sm leading-relaxed shadow-sm whitespace-pre-wrap break-words">
              <div class="flex items-center gap-2 mb-1">
                <span class="text-[10px] font-semibold uppercase tracking-wide text-indigo-600">
                  Asistente IA
                </span>
                <span class="inline-flex items-center gap-1 text-[11px] text-gray-400">
                  escribiendo
                  <span class="inline-flex gap-0.5">
                    <span class="h-1 w-1 rounded-full bg-indigo-500 animate-bounce" style="animation-delay: 0ms"></span>
                    <span class="h-1 w-1 rounded-full bg-indigo-500 animate-bounce" style="animation-delay: 150ms"></span>
                    <span class="h-1 w-1 rounded-full bg-indigo-500 animate-bounce" style="animation-delay: 300ms"></span>
                  </span>
                </span>
              </div>
              <div v-if="streamingReply">{{ streamingReply }}</div>
              <div v-else class="text-xs text-gray-400 italic">
                Generando respuesta con {{ selectedModel }}...
              </div>
            </div>
          </div>
        </div>

        <!-- Caja de entrada -->
        <form
          class="bg-white border-t border-gray-200 p-3 shrink-0"
          @submit.prevent="handleSend"
        >
          <div class="flex items-end gap-2">
            <label for="ollama-prompt-input" class="sr-only">Escribe tu mensaje</label>
            <textarea
              id="ollama-prompt-input"
              ref="inputRef"
              v-model="prompt"
              rows="1"
              :disabled="isLoading"
              placeholder="Escribe tu consulta para Ollama..."
              class="flex-1 resize-none max-h-28 rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
              @input="autoResize"
              @keydown.enter.exact.prevent="handleSend"
            ></textarea>

            <button
              v-if="isLoading"
              type="button"
              class="shrink-0 inline-flex items-center justify-center rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 transition shadow-sm"
              @click="stopGeneration"
            >
              Detener
            </button>

            <button
              v-else
              type="submit"
              :disabled="!prompt.trim() || !selectedModel"
              class="shrink-0 inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Enviar</span>
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
          <p class="mt-1.5 text-[10px] text-gray-400 flex items-center justify-between">
            <span>API local: /api/chat</span>
            <span>Enter enviar · Shift+Enter nueva línea</span>
          </p>
        </form>
      </section>
    </transition>

    <!-- Botón flotante para abrir/cerrar -->
    <button
      type="button"
      class="group inline-flex items-center gap-2.5 rounded-full bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-indigo-700 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all"
      :aria-expanded="widgetStore.isOpen"
      aria-label="Abrir asistente de IA local"
      @click="widgetStore.toggle()"
    >
      <span class="relative flex h-3 w-3">
        <span
          v-if="connectionState === 'online'"
          class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"
        ></span>
        <span
          class="relative inline-flex rounded-full h-3 w-3"
          :class="statusDotClass"
        ></span>
      </span>

      <svg
        v-if="!widgetStore.isOpen"
        class="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
      <svg
        v-else
        class="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
      </svg>

      <span class="hidden sm:inline">
        {{ widgetStore.isOpen ? 'Ocultar asistente' : 'Asistente IA' }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import {
  ChatMessage,
  OllamaModelInfo,
  listOllamaModels,
  streamOllamaChat,
} from '@/services/ollama'
import { useChatWidgetStore } from '@/stores/chat'

const STORAGE_KEY = 'actividad5_ollama_chat_history'

const widgetStore = useChatWidgetStore()

const prompt = ref('')
const messages = ref<ChatMessage[]>([])
const availableModels = ref<OllamaModelInfo[]>([])
const selectedModel = ref('')
const isCheckingModels = ref(false)
const isLoading = ref(false)
const streamingReply = ref('')
const errorMessage = ref('')
const connectionState = ref<'checking' | 'online' | 'offline'>('checking')

const messagesContainer = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLTextAreaElement | null>(null)
let activeAbortController: AbortController | null = null

const quickPrompts = [
  '¿Qué ventajas tiene usar IA local con Ollama?',
  'Explícame brevemente cómo funciona Vue 3 con Tailwind CSS',
  'Dame 3 consejos para mejorar la usabilidad de un sitio web',
]

const statusDotClass = computed(() => {
  if (connectionState.value === 'online') return 'bg-emerald-400'
  if (connectionState.value === 'checking') return 'bg-amber-300'
  return 'bg-red-400'
})

const statusLabel = computed(() => {
  if (connectionState.value === 'online') return 'Ollama conectado (local)'
  if (connectionState.value === 'checking') return 'Verificando conexión...'
  return 'Ollama sin conexión'
})

function formatTime(date = new Date()): string {
  return date.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

function autoResize() {
  const el = inputRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 112)}px`
}

function loadSavedHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      messages.value = parsed.filter(
        (m) => m && typeof m.content === 'string' && (m.role === 'user' || m.role === 'assistant')
      )
    }
  } catch {
    messages.value = []
  }
}

function saveHistory() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.value))
  } catch {
    // ignora errores de cuota en localStorage
  }
}

async function loadModels() {
  isCheckingModels.value = true
  connectionState.value = 'checking'
  errorMessage.value = ''

  try {
    const models = await listOllamaModels()
    availableModels.value = models
    connectionState.value = 'online'

    if (models.length === 0) {
      selectedModel.value = ''
      errorMessage.value =
        'Ollama está conectado pero no tiene modelos descargados. Ejecuta "ollama pull qwen2.5:1.5b".'
    } else if (!selectedModel.value || !models.some((m) => m.name === selectedModel.value)) {
      const preferred =
        models.find((m) => m.name.startsWith('qwen2.5')) ||
        models.find((m) => m.name.startsWith('llama3.2')) ||
        models[0]
      selectedModel.value = preferred.name
    }
  } catch (err: unknown) {
    connectionState.value = 'offline'
    availableModels.value = []
    errorMessage.value =
      err instanceof Error
        ? err.message
        : 'No se pudo conectar con Ollama en http://localhost:11434.'
  } finally {
    isCheckingModels.value = false
  }
}

function clearConversation() {
  if (isLoading.value) return
  messages.value = []
  streamingReply.value = ''
  errorMessage.value = ''
  saveHistory()
}

function stopGeneration() {
  if (activeAbortController) {
    activeAbortController.abort()
    activeAbortController = null
  }
}

async function handleSend() {
  const text = prompt.value.trim()
  if (!text || isLoading.value) return

  if (!selectedModel.value) {
    await loadModels()
    if (!selectedModel.value) return
  }

  errorMessage.value = ''
  const userMessage: ChatMessage = {
    id: createId(),
    role: 'user',
    content: text,
    timestamp: formatTime(),
  }

  messages.value.push(userMessage)
  saveHistory()
  prompt.value = ''
  if (inputRef.value) {
    inputRef.value.style.height = 'auto'
  }
  scrollToBottom()

  isLoading.value = true
  streamingReply.value = ''
  activeAbortController = new AbortController()

  try {
    const historyForApi = messages.value.map((m) => ({
      role: m.role,
      content: m.content,
    }))

    const fullReply = await streamOllamaChat({
      model: selectedModel.value,
      messages: historyForApi,
      signal: activeAbortController.signal,
      onToken: (token) => {
        streamingReply.value += token
        scrollToBottom()
      },
    })

    const finalContent = fullReply.trim() || streamingReply.value.trim()
    if (finalContent) {
      messages.value.push({
        id: createId(),
        role: 'assistant',
        content: finalContent,
        timestamp: formatTime(),
      })
      saveHistory()
    }
    connectionState.value = 'online'
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (streamingReply.value.trim()) {
        messages.value.push({
          id: createId(),
          role: 'assistant',
          content: `${streamingReply.value.trim()} (respuesta detenida)`,
          timestamp: formatTime(),
        })
        saveHistory()
      }
    } else {
      connectionState.value = 'offline'
      errorMessage.value =
        err instanceof Error
          ? err.message
          : 'Error inesperado al consultar el modelo local de Ollama.'
    }
  } finally {
    isLoading.value = false
    streamingReply.value = ''
    activeAbortController = null
    scrollToBottom()
  }
}

function sendQuickPrompt(text: string) {
  prompt.value = text
  handleSend()
}

watch(
  () => widgetStore.isOpen,
  (open) => {
    if (open) {
      if (availableModels.value.length === 0 && !isCheckingModels.value) {
        loadModels()
      }
      const queued = widgetStore.consumePendingPrompt()
      if (queued) {
        prompt.value = queued
        nextTick(() => {
          handleSend()
        })
      } else {
        scrollToBottom()
        nextTick(() => inputRef.value?.focus())
      }
    }
  }
)

watch(
  () => widgetStore.pendingPrompt,
  (queued) => {
    if (queued && widgetStore.isOpen) {
      const text = widgetStore.consumePendingPrompt()
      if (text) {
        prompt.value = text
        handleSend()
      }
    }
  }
)

onMounted(() => {
  loadSavedHistory()
  loadModels()
})
</script>
