# Actividad 5 — Diseño Web II: Integración de IA local con Ollama en Vue 3 + Tailwind CSS

Integración de un asistente virtual flotante conectado a un modelo de lenguaje local mediante la API nativa de **Ollama**, sobre el proyecto base de **Vue 3 + Tailwind CSS (Opción C)**.

- **Estudiante:** Ana Maribel Maydana Espejo
- **Materia:** Diseño Web II
- **Repositorio en GitHub:** https://github.com/AnaMaydana/actividad5-disenoweb2-maydana

---

## 1. Proyecto base elegido

Se seleccionó la **Opción C: Proyecto Vue 3 con Tailwind (starter)**.

- **Repositorio original:** https://github.com/feitian124/vue3-tailwind3-website-starter
- **Tecnologías del proyecto base:** Vue 3 (Composition API), Vite, TypeScript, Tailwind CSS 3, daisyUI, Pinia y Vue Router.

---

## 2. Modelo de Ollama utilizado

Se utilizó el modelo ligero **`qwen2.5:1.5b`** (familia `qwen2`, 1.5B de parámetros, cuantización `Q4_K_M`), ideal para ejecución local rápida y respuestas fluidas en español. Además, el selector del widget detecta automáticamente cualquier otro modelo instalado en Ollama (por ejemplo `qwen2.5-coder:1.5b` o `llama3.2`).

Comando para descargar el modelo:

```bash
ollama pull qwen2.5:1.5b
```

---

## 3. Instrucciones de ejecución

### Requisitos previos
- Node.js (v18 o superior) y npm
- [Ollama](https://ollama.com) instalado en el equipo

### Paso 1: Iniciar Ollama y verificar el modelo

```bash
# Iniciar el servicio local de Ollama (http://localhost:11434)
ollama serve

# En otra terminal, descargar el modelo si aún no está instalado
ollama pull qwen2.5:1.5b
```

### Paso 2: Instalar dependencias y ejecutar el proyecto Vue

```bash
# Instalar dependencias (sin descargar el binario de Cypress)
CYPRESS_INSTALL_BINARY=0 npm install --legacy-peer-deps

# Iniciar el servidor de desarrollo
npm run dev
```

Luego abre el navegador en `http://localhost:3000` y haz clic en el botón flotante **"Asistente IA"** en la esquina inferior derecha (o en el botón **"Abrir Asistente IA"** del encabezado/portada).

---

## 4. Descripción de la integración con Ollama

La integración consume directamente la **API nativa local de Ollama** (sin servicios en la nube):

- **Servicio HTTP ([`src/services/ollama.ts`](src/services/ollama.ts)):**
  - Utiliza `fetch` nativo contra `http://localhost:11434/api/tags` para listar los modelos instalados localmente y verificar el estado del servicio.
  - Utiliza `fetch` con `POST` hacia `http://localhost:11434/api/chat` con `stream: true`, enviando el historial de la conversación y procesando la respuesta en streaming línea por línea (NDJSON) con `TextDecoder('utf-8')`.
  - Incluye respaldo automático con el proxy local `/ollama` configurado en [`vite.config.ts`](vite.config.ts) para evitar bloqueos de CORS o acceso desde red local.
- **Estado global del widget ([`src/stores/chat.ts`](src/stores/chat.ts)):**
  - Store de Pinia (`useChatWidgetStore`) que permite abrir/cerrar el widget flotante o enviar preguntas rápidas desde cualquier página del sitio.
- **Componente de chat flotante ([`src/components/OllamaChatWidget.vue`](src/components/OllamaChatWidget.vue)):**
  - Creado desde cero e integrado globalmente en [`src/App.vue`](src/App.vue) para estar disponible en todas las rutas.
  - **Estados manejados:**
    - *Conexión:* verificación automática (`checking`, `online`, `offline`) con indicador visual de estado.
    - *Carga ("escribiendo..."):* animación de puntos suspensivos y streaming progresivo de tokens, además de botón **Detener** mediante `AbortController`.
    - *Error:* alerta clara en español cuando Ollama no está ejecutándose o no tiene modelos descargados, con comando sugerido y botón **Reintentar conexión**.
    - *Usabilidad:* historial persistente en `localStorage`, botón **Limpiar conversación**, selector dinámico de modelos, sugerencias rápidas y envío con `Enter` (`Shift + Enter` para salto de línea).

---

## 5. Modificaciones visuales y de experiencia de usuario

- Se adaptó el widget flotante al sistema visual existente del starter (`indigo-600` como color primario, fondos `gray-50` y `white`, tipografía limpia y bordes suaves de Tailwind CSS 3).
- Se renovaron [`src/components/MyHeader.vue`](src/components/MyHeader.vue), [`src/pages/index.vue`](src/pages/index.vue), [`src/pages/about.vue`](src/pages/about.vue), [`src/components/MyFooter.vue`](src/components/MyFooter.vue) e [`index.html`](index.html) en español, manteniendo una línea visual moderna, responsive y coherente entre el sitio y el asistente de IA.
- Se incorporaron accesos directos en la portada para abrir el asistente con preguntas de ejemplo en un solo clic.

---

## 6. Dificultades encontradas y cómo se resolvieron

1. **Posibles restricciones de CORS y acceso desde otra IP de la red local:**
   - *Problema:* Al consultar `http://localhost:11434` directamente desde el navegador, en ciertos entornos o al acceder desde otro dispositivo de la red local pueden producirse errores de CORS o de conexión.
   - *Solución:* Se configuró un proxy en [`vite.config.ts`](vite.config.ts) (`/ollama` → `http://localhost:11434`) y un mecanismo de respaldo en [`src/services/ollama.ts`](src/services/ollama.ts) que utiliza `http://localhost:11434` en local y recurre automáticamente a `/ollama` si ocurre un bloqueo.
2. **Caracteres acentuados en streaming (UTF-8):**
   - *Problema:* Al leer fragmentos binarios de `/api/chat` en tiempo real, caracteres multibyte del español (`á`, `é`, `ñ`, `¿`) pueden dividirse entre dos chunks.
   - *Solución:* Se utilizó `TextDecoder('utf-8')` con `{ stream: true }` y un acumulador de líneas para analizar cada objeto JSON completo sin corromper acentos.
3. **Compatibilidad de dependencias heredadas del starter (`@intlify/vite-plugin-vue-i18n` y Cypress 9):**
   - *Problema:* El repositorio base utiliza `@intlify/vite-plugin-vue-i18n@3.3.1`, cuya dependencia transitiva `@intlify/message-compiler` resolvía a una versión ESM-only incompatible con Vite 2 en Node moderno, generando `ERR_PACKAGE_PATH_NOT_EXPORTED`; además Cypress 9 ralentizaba `npm install`.
   - *Solución:* Se reemplazó el plugin conflictivo cargando los mensajes de idioma directamente en [`src/i18n.ts`](src/i18n.ts) (manteniendo `vue-i18n` totalmente funcional) y se instalaron las dependencias con `CYPRESS_INSTALL_BINARY=0 npm install --legacy-peer-deps`, logrando que `npm run dev` y `npm run build` funcionen sin errores.

---

## 7. Vinculación con el ODS 8: Trabajo decente y crecimiento económico

La integración de modelos de inteligencia artificial locales con Ollama en una aplicación Vue 3 contribuye directamente al **ODS 8 (Trabajo decente y crecimiento económico)** desde dos pilares clave. Por un lado, promueve la **soberanía tecnológica y la reducción de costos**, ya que permite a pequeños proyectos, instituciones educativas y emprendimientos incorporar asistentes inteligentes sin depender de suscripciones ni tarifas variables por token en servicios en la nube, haciendo la innovación más accesible e inclusiva. Por otro lado, impulsa el **desarrollo de competencias altamente demandadas** en el mercado laboral actual —como el consumo de APIs de LLMs en streaming, el manejo de estados asíncronos y el diseño de interfaces conversacionales en frameworks modernos—, fortaleciendo la empleabilidad y la competitividad profesional en el sector tecnológico.
