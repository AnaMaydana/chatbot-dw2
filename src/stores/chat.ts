import { acceptHMRUpdate, defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * Store global de Pinia para controlar el estado del widget flotante de chat.
 * Permite abrir/cerrar el asistente y encolar preguntas rápidas desde cualquier ruta.
 */
export const useChatWidgetStore = defineStore('chatWidget', () => {
  /** Indica si el panel flotante del asistente está visible. */
  const isOpen = ref(false)
  /** Consulta rápida pendiente de enviarse automáticamente al abrir el panel. */
  const pendingPrompt = ref('')

  /** Abre el widget y, opcionalmente, encola una consulta inicial. */
  function open(promptText?: string) {
    isOpen.value = true
    if (promptText) {
      pendingPrompt.value = promptText
    }
  }

  /** Cierra el panel flotante del asistente. */
  function close() {
    isOpen.value = false
  }

  /** Alterna entre estado abierto y cerrado. */
  function toggle() {
    isOpen.value = !isOpen.value
  }

  /** Extrae y limpia la consulta rápida encolada para evitar envíos duplicados. */
  function consumePendingPrompt(): string {
    const text = pendingPrompt.value
    pendingPrompt.value = ''
    return text
  }

  return {
    isOpen,
    pendingPrompt,
    open,
    close,
    toggle,
    consumePendingPrompt,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useChatWidgetStore, import.meta.hot))
}
