# Integración de Inteligencia Artificial Local con Ollama en una Aplicación Web Vue 3 + Tailwind CSS desplegada sobre Nginx

**Documento Técnico — Formato IMRyD**

- **Asignatura:** Diseño Web II — Actividad 5
- **Estudiante:** Ana Maribel Maydana Espejo
- **Proyecto base:** Opción C (`vue3-tailwind3-website-starter` — Vue 3 + Vite + TypeScript + Tailwind CSS 3)
- **Modelo local principal:** `qwen2.5:1.5b` (compatible con `qwen2.5-coder:1.5b` y cualquier modelo instalado en Ollama)
- **Servidor de producción:** Nginx en puerto `8080` (`http://localhost:8080` / `http://172.25.4.236:8080`)
- **Repositorio en GitHub:** https://github.com/AnaMaydana/chatbot-dw2

---

## Resumen

El presente documento describe el diseño, implementación, despliegue y validación de un asistente virtual flotante impulsado por inteligencia artificial local mediante **Ollama**, integrado en una aplicación web moderna construida con **Vue 3**, **TypeScript**, **Pinia** y **Tailwind CSS 3**, y servida en producción sobre **Nginx en el puerto 8080**. A diferencia de soluciones dependientes de servicios propietarios en la nube, la arquitectura consume directamente la API nativa local de Ollama (`/api/tags` y `/api/chat`) en modo *streaming* NDJSON a través de un proxy inverso en Nginx (`/ollama/`), evitando restricciones de CORS y habilitando el acceso desde la red local (`172.25.4.236:8080`). El sistema incorpora selección dinámica de modelos locales, ajuste en tiempo real de parámetros de inferencia (`temperature`, `top_p`, `num_predict` e instrucciones personalizadas de sistema), gestión robusta de estados de carga y error, historial persistente y un selector global de tres temas de color (**Claro**, **Oscuro** y **Esmeralda**). Los resultados demuestran una operación estable, sin errores en consola y alineada con el **ODS 8 (Trabajo decente y crecimiento económico)** al reducir barreras económicas de adopción tecnológica y fortalecer competencias en desarrollo web moderno.

**Palabras clave:** Inteligencia artificial local, Ollama, Vue 3, Tailwind CSS, Nginx, Streaming NDJSON, ODS 8.

---

## 1. Introducción

La incorporación de asistentes conversacionales basados en modelos de lenguaje de gran tamaño (LLM) se ha convertido en un estándar creciente dentro de las aplicaciones web modernas. Sin embargo, el enfoque predominante basado en APIs comerciales en la nube introduce barreras relevantes en contextos académicos, institucionales y de pequeños emprendimientos: costos recurrentes por token, dependencia de conectividad externa, límites de cuota y preocupaciones sobre privacidad de los datos enviados a terceros.

En respuesta a estas limitaciones, herramientas de inferencia local como **Ollama** permiten ejecutar modelos abiertos y cuantizados directamente en el equipo del usuario o en un servidor de red local, exponiendo una API HTTP REST sencilla y estandarizada en `127.0.0.1:11434`.

### 1.1 Objetivo general
Integrar un asistente conversacional de inteligencia artificial local conectado a la API nativa de Ollama dentro de una aplicación web Vue 3 + Tailwind CSS 3, con parámetros configurables de generación, soporte multi-tema y despliegue productivo sobre **Nginx en el puerto 8080**.

### 1.2 Objetivos específicos
1. Adaptar un proyecto base en Vue 3 + Tailwind CSS 3 (Opción C) manteniendo una arquitectura modular, limpia y comentada.
2. Implementar un servicio HTTP en TypeScript para consumir `/api/tags` y `/api/chat` con lectura progresiva (*streaming*) y parámetros configurables (`temperature`, `top_p`, `num_predict` e instrucciones de sistema).
3. Desarrollar un componente flotante de chat usable y accesible con manejo de estados de conexión, carga (*escribiendo...*), cancelación (`AbortController`), errores recuperables y persistencia en `localStorage`.
4. Incorporar un sistema global de apariencia en tres modos (**Claro**, **Oscuro** y **Esmeralda**) y una vista de diagnóstico de conexión con Ollama.
5. Desplegar el compilado de producción (`dist/`) sobre **Nginx en el puerto 8080** con proxy inverso sin *buffering* hacia Ollama, garantizando funcionamiento tanto en `localhost` como desde la IP de red local (`172.25.4.236:8080`).

---

## 2. Metodología

### 2.1 Selección del proyecto base y pila tecnológica
Se seleccionó la **Opción C** (`vue3-tailwind3-website-starter`), conformada por:
- **Vue 3** (Composition API con `<script setup>`) y **TypeScript**.
- **Vite** como empaquetador y entorno de compilación hacia `dist/`.
- **Tailwind CSS 3** para diseño responsivo y sistema de utilidades.
- **Pinia** para gestión de estado global reactivo.
- **Vue Router** con generación automática de rutas (`vite-plugin-pages` y `vite-plugin-vue-layouts`).

### 2.2 Selección del modelo local de Ollama
Se empleó como modelo principal **`qwen2.5:1.5b`** (familia `qwen2`, 1.5B parámetros, cuantización `Q4_K_M`, tamaño en disco ~986 MB), acompañado en pruebas por **`qwen2.5-coder:1.5b`**. Esta elección responde a tres criterios técnicos:
1. **Eficiencia en hardware convencional:** se ejecuta completamente en CPU sin requerir GPU dedicada, con tiempos de respuesta fluidos.
2. **Calidad en español:** ofrece redacción coherente, concisa y buena comprensión de instrucciones de sistema en idioma español.
3. **Flexibilidad:** la interfaz consulta dinámicamente `/api/tags`, por lo que cualquier modelo adicional descargado con `ollama pull` queda disponible automáticamente en el selector.

### 2.3 Arquitectura del sistema y despliegue en Nginx (puerto 8080)
Para evitar problemas de CORS al consumir Ollama desde el navegador —especialmente al acceder por IP de red local (`http://172.25.4.236:8080`)— se diseñó una arquitectura de proxy inverso en **Nginx**:

```text
[Navegador del usuario]
  http://localhost:8080  o  http://172.25.4.236:8080
           │
           ▼
[Nginx — Puerto 8080 (nginx/default.conf)]
  ├── /             ──► Sirve SPA compilada en dist/ (try_files ... /index.html)
  ├── /assets/      ──► Activos estáticos con caché y compresión Gzip
  └── /ollama/*     ──► Proxy inverso a http://127.0.0.1:11434/*
                        (proxy_buffering off, Origin/Referer limpiados)
                                 │
                                 ▼
                    [Servicio local de Ollama]
                    GET  /api/tags  (modelos instalados)
                    POST /api/chat  (streaming NDJSON + options)
```

La configuración de Nginx se encuentra versionada en `nginx/default.conf` junto con `docker-compose.yml` (`nginx:alpine` con `network_mode: host`), lo que permite levantar el entorno productivo en el puerto `8080` de forma reproducible y sin modificar la configuración global del sistema operativo.

### 2.4 Organización modular del código
La lógica propia se estructuró de manera desacoplada y comentada en los siguientes módulos:

| Archivo | Responsabilidad principal |
|---|---|
| `src/services/ollama.ts` | Cliente HTTP con `fetch` hacia `/ollama/api/tags` y `/ollama/api/chat`, decodificación streaming NDJSON en UTF-8, saneamiento de hiperparámetros (`sanitizeOllamaOptions`) y construcción dinámica del prompt de sistema (`buildSystemPrompt`) con la identidad real del modelo local. |
| `src/components/OllamaChatWidget.vue` | Widget flotante global con selector de modelo, panel desplegable de parámetros configurables (`temperature`, `top_p`, `num_predict`, instrucciones personalizadas), burbujas de chat con telemetría real (modelo, duración y tokens), botón **Detener** (`AbortController`), manejo de errores y persistencia en `localStorage`. |
| `src/stores/chat.ts` | Store de Pinia (`useChatWidgetStore`) para abrir/cerrar el widget y enviar preguntas rápidas desde cualquier página del sitio. |
| `src/stores/theme.ts` | Store de Pinia (`useThemeStore`) para gestionar los tres temas globales (**Claro**, **Oscuro** y **Esmeralda**) mediante `data-app-theme` y `localStorage`. |
| `src/assets/index.postcss` | Definición de variables CSS semánticas por tema (`light`, `dark`, `emerald`) y clases reutilizables que mantienen contraste y cohesión visual en todas las vistas. |
| `src/components/MyHeader.vue` | Barra de navegación superior con enlaces, selector de los 3 modos de color y botón de acceso rápido al asistente. |
| `src/pages/tool.vue` | Página de diagnóstico (`/tool`) que consulta `/ollama/api/tags` y muestra familia, cantidad de parámetros y nivel de cuantización de cada modelo local. |

### 2.5 Parámetros configurables de inferencia
El servicio `streamOllamaChat` envía el bloque `options` soportado nativamente por la API `/api/chat` de Ollama:
- **`temperature`** (`0.0` a `1.5`, predeterminado `0.7`): regula el equilibrio entre respuestas precisas/deterministas y respuestas creativas.
- **`top_p`** (`0.1` a `1.0`, predeterminado `0.9`): controla el muestreo *nucleus* sobre el conjunto de tokens más probables.
- **`num_predict`** (`64` a `2048`, predeterminado `512`): define el máximo de tokens generados por respuesta.
- **Instrucciones adicionales del sistema (opcional):** permite adaptar el tono o rol del asistente manteniendo la identificación exacta del modelo local.

Todos los valores se sanean dentro de rangos seguros antes de enviarse y se persisten en `localStorage`, ofreciendo un botón **Restablecer** para volver a los valores recomendados.

---

## 3. Resultados

### 3.1 Compilación y despliegue en producción sobre Nginx
Al ejecutar `npm run build`, Vite compiló los 55 módulos de la aplicación en la carpeta `dist/` sin errores de TypeScript ni fallos de empaquetado. Posteriormente, el contenedor `nginx:alpine` levantó el servicio en el puerto `8080`, respondiendo con estado HTTP `200 OK` tanto en `http://localhost:8080/` como en la interfaz de red `http://172.25.4.236:8080/`, incluyendo recargas directas en rutas internas (`/about` y `/tool`) gestionadas por Vue Router.

### 3.2 Validación de la API local de Ollama a través de Nginx
Se ejecutaron pruebas directas contra el proxy inverso de Nginx simulando tráfico de navegador desde la IP de red (`Origin: http://172.25.4.236:8080`):
- **`GET /ollama/api/tags`:** devolvió HTTP `200 OK` con el listado completo de modelos locales detectados (`qwen2.5:1.5b` y `qwen2.5-coder:1.5b`) y sus metadatos (`qwen2`, `1.5B`, `Q4_K_M`).
- **`POST /ollama/api/chat` (streaming NDJSON con `options`):** devolvió HTTP `200 OK` sin bloqueo CORS ni `HTTP 403`. Al consultar *"¿Qué modelo eres?"*, el modelo `qwen2.5:1.5b` respondió en español identificándose correctamente con su nombre exacto (`qwen2.5:1.5b`) y reportando las métricas reales de inferencia (`total_duration` y `eval_count`), visibles al pie de cada respuesta en la interfaz.

### 3.3 Validación visual y de experiencia de usuario
- **Sistema multi-tema:** el selector en el encabezado permite alternar instantáneamente entre **Claro**, **Oscuro** y **Esmeralda**, aplicando transiciones suaves y persistiendo la elección al recargar la página (sin parpadeo inicial gracias al script de precarga en `index.html`).
- **Usabilidad del widget:** el panel flotante funciona en escritorio y móvil, permite enviar con `Enter` (`Shift + Enter` para salto de línea), muestra la animación de *escribiendo...* durante la recepción de tokens, permite detener la generación en cualquier instante y ofrece mensajes de error claros con botón **Reintentar conexión** cuando Ollama no está activo.
- **Consola limpia:** la carga del sitio, navegación entre rutas, cambio de temas y envío de consultas no generan errores en la consola del navegador.

---

## 4. Discusión

### 4.1 Dificultades encontradas y soluciones aplicadas
1. **Bloqueo `HTTP 403 Forbidden` de Ollama al acceder desde la IP de red local (`172.25.4.236:8080`):**
   - *Causa:* por defecto, Ollama valida la cabecera `Origin` en peticiones `POST /api/chat` y rechaza orígenes distintos de `localhost`.
   - *Solución:* en `nginx/default.conf` (y en `vite.config.ts`) se limpiaron las cabeceras `Origin` y `Referer` en el proxy `/ollama/`, permitiendo operar desde cualquier dispositivo de la red local sin alterar el servicio del sistema de Ollama.
2. **Identificación imprecisa del modelo por parte de LLMs ligeros:**
   - *Causa:* modelos pequeños como `qwen2.5:1.5b` no conocen su etiqueta exacta de Ollama ni su entorno de ejecución salvo que se indique explícitamente en el contexto inicial.
   - *Solución:* se implementó `buildSystemPrompt`, que inyecta dinámicamente el nombre exacto del modelo activo y sus metadatos reales, además de mostrar en cada burbuja la etiqueta verificada devuelta por el campo `model` de la respuesta de Ollama.
3. **Streaming en tiempo real a través de Nginx y decodificación UTF-8:**
   - *Causa:* por defecto, Nginx almacena en búfer las respuestas de proxy (retrasando el *streaming*) y los chunks binarios pueden dividir caracteres acentuados del español (`á`, `é`, `ñ`, `¿`).
   - *Solución:* se habilitó `proxy_buffering off` y `chunked_transfer_encoding on` en Nginx, y en el cliente se utilizó `TextDecoder('utf-8')` con `{ stream: true }` y acumulador por líneas NDJSON.
4. **Compatibilidad de dependencias heredadas del starter (`@intlify/vite-plugin-vue-i18n`):**
   - *Causa:* incompatibilidad ESM en Node moderno (`ERR_PACKAGE_PATH_NOT_EXPORTED`).
   - *Solución:* carga directa de diccionarios de idioma en `src/i18n.ts` manteniendo `vue-i18n` operativo.

### 4.2 Vinculación con el ODS 8: Trabajo decente y crecimiento económico
La solución implementada contribuye de forma concreta al **Objetivo de Desarrollo Sostenible 8 (Promover el crecimiento económico inclusivo y sostenible, el empleo y el trabajo decente para todos)**:
- **Soberanía tecnológica y reducción de costos operativos:** pequeños negocios, estudiantes y centros educativos pueden incorporar asistentes inteligentes en sus plataformas web usando hardware ya disponible, eliminando tarifas variables por API en la nube y reduciendo la brecha digital.
- **Desarrollo de competencias profesionales de alta demanda:** la arquitectura abordada integra consumo de APIs de LLMs en *streaming*, control de hiperparámetros de inferencia, diseño responsivo accesible multi-tema y despliegue productivo sobre Nginx, habilidades clave para la empleabilidad en ingeniería de software y diseño web moderno.

### 4.3 Limitaciones y trabajo futuro
- En equipos sin GPU, la primera carga del modelo en memoria (arranque en frío) puede demorar varios segundos; las consultas posteriores son significativamente más rápidas mientras el modelo permanece cargado.
- Como mejoras futuras se puede incorporar renderizado de Markdown con resaltado de sintaxis en las respuestas del chat, exportación de conversaciones y soporte para modelos multimodales locales en Ollama.

---

## 5. Conclusiones

Se logró integrar satisfactoriamente un asistente conversacional de inteligencia artificial 100 % local mediante la API nativa de **Ollama** dentro de una aplicación web **Vue 3 + Tailwind CSS 3**, superando las limitaciones de CORS, *streaming* y despliegue en red local mediante un servidor productivo **Nginx en el puerto 8080**. La incorporación de parámetros configurables de inferencia (`temperature`, `top_p`, `num_predict` e instrucciones personalizadas), la telemetría real del modelo en cada respuesta y el sistema global de tres temas (**Claro**, **Oscuro** y **Esmeralda**) consolidan una aplicación estable, organizada, documentada y sin errores de ejecución, aportando valor práctico y educativo alineado con el ODS 8.

---

## 6. Referencias

- Ollama. (2025). *Ollama REST API Documentation (`/api/chat`, `/api/tags`)*. https://github.com/ollama/ollama/blob/main/docs/api.md
- Qwen Team, Alibaba Cloud. (2024). *Qwen2.5 Technical Report*. https://qwenlm.github.io/
- Vue.js. (2025). *Vue 3 Documentation — Composition API*. https://vuejs.org/
- Tailwind Labs. (2025). *Tailwind CSS v3 Documentation*. https://v3.tailwindcss.com/
- NGINX, Inc. (2025). *NGINX Reverse Proxy Documentation*. https://docs.nginx.com/
- Organización de las Naciones Unidas (ONU). (2015). *Objetivo 8: Trabajo decente y crecimiento económico*. https://www.un.org/sustainabledevelopment/es/economic-growth/
