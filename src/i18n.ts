import { createI18n } from 'vue-i18n'

const messages = {
  es: {
    intro: {
      'dynamic-route': 'Demostración de ruta dinámica',
    },
  },
  en: {
    intro: {
      'dynamic-route': 'Demo of dynamic route',
    },
  },
}

const i18n = createI18n({
  legacy: false,
  locale: 'es',
  fallbackLocale: 'en',
  messages,
})

export default i18n
