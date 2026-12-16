# Actividad 5 — Diseño Web II: Integración de IA local con Ollama en Vue 3 + Tailwind CSS (Nginx p8080)

Integración de un asistente virtual flotante conectado a un modelo de lenguaje local mediante la API nativa de **Ollama**, sobre el proyecto base de **Vue 3 + Tailwind CSS (Opción C)**, con **parámetros configurables del modelo**, **selector de 3 temas de color** y despliegue en producción sobre **Nginx en el puerto 8080**.

- **Estudiante:** Ana Maribel Maydana Espejo
- **Materia:** Diseño Web II
- **Repositorio en GitHub:** https://github.com/AnaMaydana/chatbot-dw2
- **Documento académico IMRyD:** [`DOCUMENTO_IMRYD.md`](DOCUMENTO_IMRYD.md)

---

## 1. Proyecto base elegido

Se seleccionó la **Opción C: Proyecto Vue 3 con Tailwind (starter)**.

- **Repositorio original:** https://github.com/feitian124/vue3-tailwind3-website-starter
- **Tecnologías utilizadas:** Vue 3 (Composition API), Vite, TypeScript, Tailwind CSS 3, Pinia, Vue Router y **Nginx** como servidor de producción y proxy inverso.

---

## 2. Modelo de Ollama utilizado y parámetros configurables

Se utilizó el modelo ligero **`qwen2.5:1.5b`** (familia `qwen2`, 1.5B de parámetros, cuantización `Q4_K_M`), ideal para ejecución local rápida y respuestas fluidas en español. Además, el widget detecta automáticamente cualquier otro modelo instalado en Ollama (por ejemplo `qwen2.5-coder:1.5b` o `llama3.2`).

Desde el botón de configuración (**⚙️**) del asistente se pueden ajustar en tiempo real los parámetros nativos de Ollama (`options` en `/api/chat`), persistidos en `localStorage`:

- **`temperature`** (`0.0` – `1.5`, por defecto `0.7`): controla precisión vs. creatividad.
- **`top_p`** (`0.1` – `1.0`, por defecto `0.9`): muestreo *nucleus*.
- **`num_predict`** (`64` – `2048`, por defecto `512`): límite máximo de tokens por respuesta.
- **Instrucciones adicionales del sistema (opcional):** personaliza el estilo de respuesta manteniendo la identidad real del modelo local.

Comando para descargar el modelo:

```bash
ollama pull qwen2.5:1.5b
```

---

## 3. Instrucciones de ejecución (Producción sobre Nginx en puerto 8080)

### Requisitos previos
- Node.js (v18 o superior) y npm
- [Ollama](https://ollama.com) instalado y en ejecución en `127.0.0.1:11434`
- Docker (para levantar `nginx:alpine`) o Nginx instalado en el sistema

### Paso 1: Iniciar Ollama y verificar el modelo

```bash
# Iniciar el servicio local de Ollama (http://127.0.0.1:11434)
ollama serve

# En otra terminal, descargar el modelo si aún no está instalado
ollama pull qwen2.5:1.5b
```

### Paso 2: Instalar dependencias y compilar para producción

```bash
# Instalar dependencias (sin descargar el binario de Cypress)
CYPRESS_INSTALL_BINARY=0 npm install --legacy-peer-deps

# Compilar el bundle de producción en dist/
npm run build
```

### Paso 3: Ejecutar sobre Nginx en el puerto 8080

**Opción A — Con Docker (`nginx:alpine`, usando [`nginx/default.conf`](nginx/default.conf) y [`docker-compose.yml`](docker-compose.yml)):**

```bash
docker run -d --name actividad5-nginx-8080 --network host --restart unless-stopped \
  -v "$(pwd)/dist:/usr/share/nginx/html:ro" \
  -v "$(pwd)/nginx/default.conf:/etc/nginx/conf.d/default.conf:ro" \
  nginx:alpine
```

*(O si tienes `docker compose`: `docker compose up -d`)*

**Opción B — Con Nginx instalado localmente en Linux:**
Copia [`nginx/default.conf`](nginx/default.conf) a `/etc/nginx/conf.d/` apuntando `root` hacia la ruta absoluta de `dist/` y recarga con `sudo nginx -s reload`.

**Acceso en el navegador:**
- Local: `http://localhost:8080`
- Red local: `http://172.25.4.236:8080`
- Diagnóstico de modelos Ollama: `http://172.25.4.236:8080/tool`

*(Modo desarrollo opcional: `npm run dev` también escucha en el puerto `8080` con proxy `/ollama`.)*

---

## 4. Descripción de la integración con Ollama

La integración consume directamente la **API nativa local de Ollama** (sin servicios en la nube):

- **Proxy inverso en Nginx ([`nginx/default.conf`](nginx/default.conf)):**
  - Sirve el compilado de producción (`dist/`) en el puerto `8080` con soporte para rutas SPA (`try_files $uri $uri/ /index.html`).
  - Redirige `/ollama/` hacia `http://127.0.0.1:11434/` con `proxy_buffering off` (indispensable para *streaming* token por token) y limpieza de cabeceras `Origin`/`Referer` para evitar errores `HTTP 403` desde cualquier IP de la red local.
- **Servicio HTTP ([`src/services/ollama.ts`](src/services/ollama.ts)):**
  - Consulta `GET /ollama/api/tags` para listar los modelos instalados localmente y verificar el estado del servicio.
  - Envía `POST /ollama/api/chat` con `stream: true`, historial de conversación, prompt de sistema con la identidad exacta del modelo activo (`buildSystemPrompt`) y bloque `options` (`temperature`, `top_p`, `num_predict`).
  - Decodifica el flujo NDJSON con `TextDecoder('utf-8')` y extrae métricas reales (`model`, `total_duration`, `eval_count`).
- **Stores de Pinia ([`src/stores/chat.ts`](src/stores/chat.ts) y [`src/stores/theme.ts`](src/stores/theme.ts)):**
  - Control global del widget flotante y del sistema de temas visuales.
- **Componente de chat flotante ([`src/components/OllamaChatWidget.vue`](src/components/OllamaChatWidget.vue)):**
  - Integrado globalmente en [`src/App.vue`](src/App.vue) para estar disponible en todas las vistas.
  - **Estados manejados:** conexión (`checking`, `online`, `offline`), carga (*escribiendo...* con *streaming* y botón **Detener** vía `AbortController`), error con reintento automático, historial persistente en `localStorage`, panel de parámetros configurables y etiqueta de modelo/tiempo/tokens en cada respuesta.

---

## 5. Modificaciones visuales, selector de temas y experiencia de usuario

- **Selector de 3 modos de color en [`src/components/MyHeader.vue`](src/components/MyHeader.vue):**
  - **Claro:** fondo gris claro, tarjetas blancas y acentos índigo.
  - **Oscuro:** fondo pizarra nocturno, tarjetas oscuras de alto contraste y acentos índigo luminosos.
  - **Esmeralda:** paleta verde menta/esmeralda fresca y accesible.
  - La selección se guarda en `localStorage` y se aplica de inmediato en todo el sitio y en el widget de chat mediante variables CSS en [`src/assets/index.postcss`](src/assets/index.postcss).
- Se renovaron [`src/pages/index.vue`](src/pages/index.vue), [`src/pages/about.vue`](src/pages/about.vue), [`src/pages/tool.vue`](src/pages/tool.vue), [`src/components/MyFooter.vue`](src/components/MyFooter.vue) e [`index.html`](index.html) completamente en español.

---

## 6. Dificultades encontradas y cómo se resolvieron

1. **Bloqueo CORS / HTTP 403 al abrir desde IP de red (`172.25.4.236:8080`):**
   - *Solución:* se configuró el proxy `/ollama/` en [`nginx/default.conf`](nginx/default.conf) y [`vite.config.ts`](vite.config.ts) limpiando `Origin` y `Referer` y desactivando el buffering (`proxy_buffering off`).
2. **Identificación del modelo por parte de LLMs ligeros (1.5B):**
   - *Solución:* se inyectó la identidad y metadatos exactos del modelo seleccionado mediante `buildSystemPrompt` y se muestra en cada burbuja el nombre real devuelto por Ollama junto con duración y tokens.
3. **Caracteres acentuados en streaming (UTF-8):**
   - *Solución:* uso de `TextDecoder('utf-8')` con `{ stream: true }` y acumulador de líneas NDJSON.
4. **Compatibilidad de `@intlify/vite-plugin-vue-i18n` en Node moderno:**
   - *Solución:* carga directa de locales en [`src/i18n.ts`](src/i18n.ts) e instalación con `CYPRESS_INSTALL_BINARY=0 npm install --legacy-peer-deps`.

---

## 7. Vinculación con el ODS 8: Trabajo decente y crecimiento económico

La integración de modelos de inteligencia artificial locales con Ollama en una aplicación Vue 3 desplegada sobre Nginx contribuye directamente al **ODS 8 (Trabajo decente y crecimiento económico)** desde dos pilares clave. Por un lado, promueve la **soberanía tecnológica y la reducción de costos**, ya que permite a pequeños proyectos, instituciones educativas y emprendimientos incorporar asistentes inteligentes sin depender de suscripciones ni tarifas variables por token en servicios en la nube, haciendo la innovación más accesible e inclusiva. Por otro lado, impulsa el **desarrollo de competencias altamente demandadas** en el mercado laboral actual —como el consumo de APIs de LLMs en streaming, el ajuste de parámetros de inferencia, el diseño de interfaces conversacionales y el despliegue sobre Nginx—, fortaleciendo la empleabilidad y la competitividad profesional en el sector tecnológico.
