import { acceptHMRUpdate, defineStore } from 'pinia'
import { ref } from 'vue'

export const useChatWidgetStore = defineStore('chatWidget', () => {
  const isOpen = ref(false)
  const pendingPrompt = ref('')

  function open(promptText?: string) {
    isOpen.value = true
    if (promptText) {
      pendingPrompt.value = promptText
    }
  }

  function close() {
    isOpen.value = false
  }

  function toggle() {
    isOpen.value = !isOpen.value
  }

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
