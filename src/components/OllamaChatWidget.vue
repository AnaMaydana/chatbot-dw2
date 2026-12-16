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
        class="mb-3 flex flex-col w-[calc(100vw-2rem)] sm:w-[410px] md:w-[440px] h-[min(82vh,640px)] rounded-2xl shadow-2xl border overflow-hidden theme-surface"
      >
        <!-- Encabezado con estado de conexión, selector de modelo y acciones -->
        <header class="px-4 py-3 shrink-0 theme-accent-bg">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <svg class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <div class="min-w-0">
                <h3 class="text-sm font-bold leading-tight truncate text-white">
                  Asistente IA Local
                </h3>
                <div class="flex items-center gap-1.5 text-xs text-white/85 mt-0.5">
                  <span
                    class="inline-block h-2 w-2 rounded-full"
                    :class="statusDotClass"
                  ></span>
                  <span class="truncate">{{ statusLabel }}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-1 shrink-0">
              <!-- Botón para mostrar/ocultar parámetros del modelo -->
              <button
                type="button"
                class="p-1.5 rounded-lg transition"
                :class="showSettings ? 'bg-white/25 text-white' : 'text-white/85 hover:bg-white/15 hover:text-white'"
                :aria-expanded="showSettings"
                title="Configurar parámetros del modelo (temperature, top_p, tokens)"
                aria-label="Configurar parámetros del modelo"
                @click="showSettings = !showSettings"
              >
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>

              <!-- Botón para limpiar historial -->
              <button
                type="button"
                class="p-1.5 rounded-lg text-white/85 hover:bg-white/15 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                :disabled="messages.length === 0 || isLoading"
                title="Limpiar conversación"
                aria-label="Limpiar conversación"
                @click="clearConversation"
              >
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>

              <!-- Botón para cerrar el widget -->
              <button
                type="button"
                class="p-1.5 rounded-lg text-white/85 hover:bg-white/15 hover:text-white transition"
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

          <!-- Barra de selección de modelo instalado en Ollama -->
          <div class="mt-2.5 flex items-center gap-2">
            <label for="ollama-model-select" class="text-[11px] font-medium text-white/90 shrink-0">
              Modelo:
            </label>
            <select
              id="ollama-model-select"
              v-model="selectedModel"
              :disabled="isCheckingModels || availableModels.length === 0"
              class="flex-1 min-w-0 rounded-lg border text-xs py-1 px-2 focus:outline-none focus:ring-2 focus:ring-white/60 disabled:opacity-60 theme-chat-select"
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
              class="p-1.5 rounded-lg bg-black/15 hover:bg-black/25 text-white/90 hover:text-white transition shrink-0"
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

        <!-- Panel desplegable de parámetros configurables de Ollama -->
        <div
          v-if="showSettings"
          class="border-b px-4 py-3 text-xs space-y-2.5 shrink-0 theme-surface-muted"
        >
          <div class="flex items-center justify-between">
            <span class="font-bold theme-text-primary">Parámetros del modelo (Ollama)</span>
            <button
              type="button"
              class="text-[11px] font-semibold underline theme-accent-text hover:opacity-80"
              @click="resetModelOptions"
            >
              Restablecer
            </button>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <!-- Control de temperatura -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <label for="opt-temperature" class="font-medium theme-text-secondary">
                  Temperatura
                </label>
                <span class="font-mono font-semibold theme-text-primary">
                  {{ modelOptions.temperature.toFixed(1) }}
                </span>
              </div>
              <input
                id="opt-temperature"
                v-model.number="modelOptions.temperature"
                type="range"
                min="0"
                max="1.5"
                step="0.1"
                class="w-full accent-indigo-600 cursor-pointer"
                @change="saveModelOptions"
              />
              <div class="flex justify-between text-[10px] theme-text-muted">
                <span>Preciso</span>
                <span>Creativo</span>
              </div>
            </div>

            <!-- Control de Top-P -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <label for="opt-top-p" class="font-medium theme-text-secondary">
                  Top-P
                </label>
                <span class="font-mono font-semibold theme-text-primary">
                  {{ modelOptions.top_p.toFixed(2) }}
                </span>
              </div>
              <input
                id="opt-top-p"
                v-model.number="modelOptions.top_p"
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                class="w-full accent-indigo-600 cursor-pointer"
                @change="saveModelOptions"
              />
              <div class="flex justify-between text-[10px] theme-text-muted">
                <span>Enfocado</span>
                <span>Amplio</span>
              </div>
            </div>
          </div>

          <!-- Control de longitud máxima en tokens -->
          <div>
            <div class="flex items-center justify-between mb-1">
              <label for="opt-num-predict" class="font-medium theme-text-secondary">
                Máximo de tokens (num_predict)
              </label>
              <span class="font-mono font-semibold theme-text-primary">
                {{ modelOptions.num_predict }}
              </span>
            </div>
            <input
              id="opt-num-predict"
              v-model.number="modelOptions.num_predict"
              type="range"
              min="64"
              max="2048"
              step="64"
              class="w-full accent-indigo-600 cursor-pointer"
              @change="saveModelOptions"
            />
          </div>

          <!-- Instrucciones adicionales opcionales para el prompt de sistema -->
          <div>
            <label for="opt-system-prompt" class="block font-medium mb-1 theme-text-secondary">
              Instrucción adicional (opcional)
            </label>
            <input
              id="opt-system-prompt"
              v-model="modelOptions.customSystemPrompt"
              type="text"
              placeholder="Ej.: Responde con ejemplos cortos de código"
              class="w-full rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none theme-chat-input"
              @change="saveModelOptions"
            />
          </div>
        </div>

        <!-- Área principal de mensajes -->
        <div
          ref="messagesContainer"
          class="flex-1 overflow-y-auto p-4 space-y-3 theme-chat-bg"
        >
          <!-- Banner de error si Ollama no responde -->
          <div
            v-if="errorMessage"
            role="alert"
            class="rounded-xl border p-3 text-xs space-y-2 theme-error-box"
          >
            <div class="flex items-start gap-2">
              <svg class="h-4 w-4 text-red-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
              <p class="leading-relaxed">{{ errorMessage }}</p>
            </div>
            <div class="flex items-center justify-between gap-2 pt-1">
              <span class="text-[11px] font-mono opacity-85">ollama serve</span>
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
            <div class="h-12 w-12 rounded-2xl flex items-center justify-center mb-3 theme-accent-badge">
              <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h4 class="text-sm font-bold theme-text-primary">
              ¡Hola! Soy tu asistente local con Ollama
            </h4>
            <p class="text-xs mt-1 max-w-xs leading-relaxed theme-text-muted">
              <template v-if="selectedModel">
                Modelo activo: <strong class="theme-text-primary">{{ selectedModel }}</strong> ejecutándose en tu equipo.
              </template>
              <template v-else>
                Ejecuto modelos de IA directamente en tu equipo sin depender de la nube.
              </template>
              Escribe una consulta o prueba una sugerencia:
            </p>

            <div class="mt-4 w-full space-y-2">
              <button
                v-for="suggestion in quickPrompts"
                :key="suggestion"
                type="button"
                class="w-full text-left text-xs font-medium border rounded-xl px-3 py-2.5 transition shadow-sm theme-prompt-card"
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
                  ? 'theme-accent-bg rounded-br-sm'
                  : 'border rounded-bl-sm theme-chat-bot'
              "
            >
              <div
                class="text-[10px] font-semibold uppercase tracking-wide mb-1 flex items-center gap-1.5"
                :class="msg.role === 'user' ? 'text-white/80' : 'theme-accent-text'"
              >
                <span>
                  {{
                    msg.role === 'user'
                      ? 'Tú'
                      : `Ollama local${msg.model ? ` · ${msg.model}` : ''}`
                  }}
                </span>
              </div>
              <div>{{ msg.content }}</div>
            </div>
            <span class="text-[10px] mt-1 px-1 theme-text-muted">
              {{ msg.timestamp }}
              <template v-if="msg.role === 'assistant' && msg.durationMs">
                · {{ (msg.durationMs / 1000).toFixed(1) }}s
              </template>
              <template v-if="msg.role === 'assistant' && msg.evalCount">
                · {{ msg.evalCount }} tokens
              </template>
            </span>
          </div>

          <!-- Respuesta en curso / Indicador "Escribiendo..." -->
          <div v-if="isLoading" class="flex flex-col items-start">
            <div class="max-w-[88%] rounded-2xl rounded-bl-sm border px-3.5 py-2.5 text-sm leading-relaxed shadow-sm whitespace-pre-wrap break-words theme-chat-bot">
              <div class="flex items-center gap-2 mb-1">
                <span class="text-[10px] font-semibold uppercase tracking-wide theme-accent-text">
                  Ollama local · {{ selectedModel }}
                </span>
                <span class="inline-flex items-center gap-1 text-[11px] theme-text-muted">
                  escribiendo
                  <span class="inline-flex gap-0.5">
                    <span class="h-1 w-1 rounded-full theme-accent-bg animate-bounce" style="animation-delay: 0ms"></span>
                    <span class="h-1 w-1 rounded-full theme-accent-bg animate-bounce" style="animation-delay: 150ms"></span>
                    <span class="h-1 w-1 rounded-full theme-accent-bg animate-bounce" style="animation-delay: 300ms"></span>
                  </span>
                </span>
              </div>
              <div v-if="streamingReply">{{ streamingReply }}</div>
              <div v-else class="text-xs italic theme-text-muted">
                Generando respuesta local con {{ selectedModel }}...
              </div>
            </div>
          </div>
        </div>

        <!-- Formulario de entrada de consultas -->
        <form
          class="border-t p-3 shrink-0 theme-surface"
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
              class="flex-1 resize-none max-h-28 rounded-xl border px-3 py-2 text-sm focus:outline-none disabled:opacity-60 theme-chat-input"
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
              class="shrink-0 inline-flex items-center justify-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed theme-accent-bg"
            >
              <span>Enviar</span>
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
          <p class="mt-1.5 text-[10px] flex items-center justify-between gap-2 theme-text-muted">
            <span class="truncate">
              T:{{ modelOptions.temperature.toFixed(1) }} · Top-P:{{ modelOptions.top_p.toFixed(2) }} · Máx:{{ modelOptions.num_predict }}
            </span>
            <span class="shrink-0">Enter enviar · Shift+Enter línea</span>
          </p>
        </form>
      </section>
    </transition>

    <!-- Botón flotante para abrir o minimizar el asistente -->
    <button
      type="button"
      class="group inline-flex items-center gap-2.5 rounded-full px-4 py-3 text-sm font-semibold shadow-lg hover:shadow-xl focus:outline-none transition-all theme-accent-bg"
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
/**
 * Widget flotante de chat conectado a Ollama local.
 * Soporta selección dinámica de modelos, ajuste de hiperparámetros
 * (temperature, top_p, num_predict e instrucciones del sistema),
 * streaming en tiempo real, cancelación vía AbortController y persistencia local.
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import {
  ChatMessage,
  DEFAULT_OLLAMA_OPTIONS,
  OllamaGenerationOptions,
  OllamaModelInfo,
  listOllamaModels,
  sanitizeOllamaOptions,
  streamOllamaChat,
} from '@/services/ollama'
import { useChatWidgetStore } from '@/stores/chat'

const STORAGE_KEY = 'actividad5_ollama_chat_history'
const OPTIONS_STORAGE_KEY = 'actividad5_ollama_options'

const widgetStore = useChatWidgetStore()

// Estado reactivo de la conversación y conexión con Ollama
const prompt = ref('')
const messages = ref<ChatMessage[]>([])
const availableModels = ref<OllamaModelInfo[]>([])
const selectedModel = ref('')
const showSettings = ref(false)
const modelOptions = ref<OllamaGenerationOptions>({ ...DEFAULT_OLLAMA_OPTIONS })
const isCheckingModels = ref(false)
const isLoading = ref(false)
const streamingReply = ref('')
const errorMessage = ref('')
const connectionState = ref<'checking' | 'online' | 'offline'>('checking')

const messagesContainer = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLTextAreaElement | null>(null)
let activeAbortController: AbortController | null = null

const quickPrompts = [
  '¿Qué modelo eres y dónde te ejecutas?',
  '¿Qué ventajas tiene usar IA local con Ollama?',
  'Explícame brevemente cómo funciona Vue 3 con Tailwind CSS',
]

/** Metadatos completos del modelo actualmente seleccionado en el desplegable. */
const selectedModelInfo = computed(
  () => availableModels.value.find((m) => m.name === selectedModel.value) ?? null
)

/** Clase visual del indicador luminoso según el estado de conexión con Ollama. */
const statusDotClass = computed(() => {
  if (connectionState.value === 'online') return 'bg-emerald-400'
  if (connectionState.value === 'checking') return 'bg-amber-300'
  return 'bg-red-400'
})

/** Texto descriptivo mostrado en la cabecera del widget. */
const statusLabel = computed(() => {
  if (connectionState.value === 'online') {
    return selectedModel.value
      ? `Ollama local · ${selectedModel.value}`
      : 'Ollama conectado (local)'
  }
  if (connectionState.value === 'checking') return 'Verificando conexión...'
  return 'Ollama sin conexión'
})

/** Formatea la hora local de un mensaje en formato HH:MM. */
function formatTime(date = new Date()): string {
  return date.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Genera un identificador único para cada burbuja de mensaje. */
function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/** Desplaza automáticamente el contenedor de mensajes hacia la última respuesta. */
function scrollToBottom() {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

/** Ajusta dinámicamente la altura del textarea conforme el usuario escribe. */
function autoResize() {
  const el = inputRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 112)}px`
}

/** Recupera el historial conversacional guardado en localStorage. */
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

/** Guarda el historial de mensajes en localStorage. */
function saveHistory() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.value))
  } catch {
    // Ignora errores de cuota en almacenamiento local
  }
}

/** Carga los parámetros configurables del modelo desde localStorage. */
function loadSavedModelOptions() {
  try {
    const raw = localStorage.getItem(OPTIONS_STORAGE_KEY)
    if (!raw) return
    modelOptions.value = sanitizeOllamaOptions(JSON.parse(raw))
  } catch {
    modelOptions.value = { ...DEFAULT_OLLAMA_OPTIONS }
  }
}

/** Persiste los parámetros configurables del modelo tras sanear rangos. */
function saveModelOptions() {
  modelOptions.value = sanitizeOllamaOptions(modelOptions.value)
  try {
    localStorage.setItem(OPTIONS_STORAGE_KEY, JSON.stringify(modelOptions.value))
  } catch {
    // Ignora errores de cuota en almacenamiento local
  }
}

/** Restaura los parámetros de inferencia a sus valores predeterminados. */
function resetModelOptions() {
  modelOptions.value = { ...DEFAULT_OLLAMA_OPTIONS }
  saveModelOptions()
}

/** Consulta los modelos instalados en Ollama y selecciona uno adecuado por defecto. */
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
        : 'No se pudo conectar con Ollama en http://127.0.0.1:11434.'
  } finally {
    isCheckingModels.value = false
  }
}

/** Limpia todos los mensajes de la sesión actual. */
function clearConversation() {
  if (isLoading.value) return
  messages.value = []
  streamingReply.value = ''
  errorMessage.value = ''
  saveHistory()
}

/** Cancela la generación en streaming en curso mediante AbortController. */
function stopGeneration() {
  if (activeAbortController) {
    activeAbortController.abort()
    activeAbortController = null
  }
}

/** Envía la consulta del usuario a Ollama /api/chat y renderiza tokens en tiempo real. */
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

    const result = await streamOllamaChat({
      model: selectedModel.value,
      modelInfo: selectedModelInfo.value,
      messages: historyForApi,
      options: modelOptions.value,
      signal: activeAbortController.signal,
      onToken: (token) => {
        streamingReply.value += token
        scrollToBottom()
      },
    })

    const finalContent = result.content.trim() || streamingReply.value.trim()
    if (finalContent) {
      messages.value.push({
        id: createId(),
        role: 'assistant',
        content: finalContent,
        timestamp: formatTime(),
        model: result.model || selectedModel.value,
        durationMs: result.totalDurationMs,
        evalCount: result.evalCount,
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
          model: selectedModel.value,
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

/** Envía una consulta predefinida desde las tarjetas de sugerencia. */
function sendQuickPrompt(text: string) {
  prompt.value = text
  handleSend()
}

// Reacciona cuando se abre el widget (incluyendo consultas rápidas encoladas desde otras páginas)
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

// Si el widget ya estaba abierto y llega una nueva pregunta rápida, la envía de inmediato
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
  loadSavedModelOptions()
  loadModels()
})
</script>
