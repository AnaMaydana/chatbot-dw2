import { acceptHMRUpdate, defineStore } from 'pinia'
import { ref } from 'vue'

/** Temas visuales disponibles en toda la aplicación. */
export type AppTheme = 'light' | 'dark' | 'emerald'

export interface ThemeOption {
  id: AppTheme
  label: string
  description: string
}

/** Catálogo ordenado de modos de color mostrados en el selector del encabezado. */
export const THEME_OPTIONS: ThemeOption[] = [
  { id: 'light', label: 'Claro', description: 'Modo claro clásico' },
  { id: 'dark', label: 'Oscuro', description: 'Modo oscuro nocturno' },
  { id: 'emerald', label: 'Esmeralda', description: 'Modo verde esmeralda' },
]

const STORAGE_KEY = 'actividad5_app_theme'

/** Valida que un valor recuperado de localStorage corresponda a un tema soportado. */
function isValidTheme(value: string | null): value is AppTheme {
  return value === 'light' || value === 'dark' || value === 'emerald'
}

/** Aplica el atributo `data-app-theme` y la clase `dark` sobre el elemento raíz <html>. */
function applyThemeToDom(theme: AppTheme) {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-app-theme', theme)
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

/**
 * Store de Pinia para gestionar la apariencia global (Claro, Oscuro y Esmeralda)
 * con persistencia automática en localStorage.
 */
export const useThemeStore = defineStore('theme', () => {
  const currentTheme = ref<AppTheme>('light')

  /** Inicializa el tema respetando la preferencia guardada o la del sistema operativo. */
  function initTheme() {
    let saved: string | null = null
    try {
      saved = localStorage.getItem(STORAGE_KEY)
    } catch {
      saved = null
    }

    if (isValidTheme(saved)) {
      currentTheme.value = saved
    } else if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      currentTheme.value = 'dark'
    } else {
      currentTheme.value = 'light'
    }

    applyThemeToDom(currentTheme.value)
  }

  /** Cambia el tema activo y guarda la selección en localStorage. */
  function setTheme(theme: AppTheme) {
    currentTheme.value = theme
    applyThemeToDom(theme)
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Ignora errores de cuota en almacenamiento local
    }
  }

  /** Rota secuencialmente entre los tres modos de color disponibles. */
  function cycleTheme() {
    const order: AppTheme[] = ['light', 'dark', 'emerald']
    const nextIdx = (order.indexOf(currentTheme.value) + 1) % order.length
    setTheme(order[nextIdx])
  }

  return {
    currentTheme,
    initTheme,
    setTheme,
    cycleTheme,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useThemeStore, import.meta.hot))
}
