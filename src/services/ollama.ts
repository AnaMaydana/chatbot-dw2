/**
 * Servicio de integración con la API nativa local de Ollama.
 *
 * Gestiona la detección de modelos instalados (/api/tags) y la generación de
 * respuestas conversacionales en streaming (/api/chat) con parámetros
 * configurables de inferencia (temperature, top_p, num_predict y prompt de sistema).
 */

/** Estructura de un mensaje almacenado en el historial del chat. */
export interface ChatMessage {
  id: string
  role: 'system' | 'user' | 'assistant'
  content: string
  timestamp: string
  /** Nombre real del modelo de Ollama que generó la respuesta. */
  model?: string
  /** Duración total de inferencia reportada por Ollama (en milisegundos). */
  durationMs?: number
  /** Número de tokens generados por el modelo local. */
  evalCount?: number
}

/** Metadatos de un modelo local devueltos por GET /api/tags de Ollama. */
export interface OllamaModelInfo {
  name: string
  size?: number
  details?: {
    family?: string
    parameter_size?: string
    quantization_level?: string
  }
}

/** Parámetros configurables enviados en el bloque `options` de /api/chat. */
export interface OllamaGenerationOptions {
  /** Controla la aleatoriedad/creatividad de las respuestas (0.0 a 1.5). */
  temperature: number
  /** Nucleus sampling: probabilidad acumulada de tokens candidatos (0.1 a 1.0). */
  top_p: number
  /** Límite máximo de tokens generados por respuesta (64 a 2048). */
  num_predict: number
  /** Instrucciones adicionales opcionales que el usuario puede añadir al sistema. */
  customSystemPrompt?: string
}

/** Valores predeterminados equilibrados para modelos ligeros como qwen2.5:1.5b. */
export const DEFAULT_OLLAMA_OPTIONS: OllamaGenerationOptions = {
  temperature: 0.7,
  top_p: 0.9,
  num_predict: 512,
  customSystemPrompt: '',
}

/** Resultado final de una llamada en streaming a /api/chat. */
export interface OllamaChatResult {
  content: string
  model: string
  totalDurationMs?: number
  evalCount?: number
}

/**
 * Construye el prompt de sistema inyectando la identidad real del modelo local
 * de Ollama junto con cualquier instrucción personalizada configurada por el usuario.
 */
export function buildSystemPrompt(
  modelName: string,
  modelInfo?: OllamaModelInfo | null,
  customInstructions?: string
): string {
  const detailsParts: string[] = []
  if (modelInfo?.details?.family) {
    detailsParts.push(`familia ${modelInfo.details.family}`)
  }
  if (modelInfo?.details?.parameter_size) {
    detailsParts.push(`${modelInfo.details.parameter_size} de parámetros`)
  }
  if (modelInfo?.details?.quantization_level) {
    detailsParts.push(`cuantización ${modelInfo.details.quantization_level}`)
  }

  const detailsText = detailsParts.length > 0 ? ` (${detailsParts.join(', ')})` : ''
  const parts = [
    'Eres el asistente virtual de este sitio web desarrollado con Vue 3 y Tailwind CSS.',
    `Te estás ejecutando de forma 100% LOCAL mediante Ollama con el modelo exacto "${modelName}"${detailsText}, a través de la API local de Ollama (/api/chat), sin usar servicios en la nube.`,
    `IMPORTANTE: Si el usuario te pregunta qué modelo eres, qué inteligencia artificial usas o si eres una IA local, responde de forma directa y exacta que eres el modelo "${modelName}"${detailsText} ejecutándose localmente en Ollama.`,
    'Responde siempre en español, de forma clara, cordial y concisa.',
  ]

  const extra = customInstructions?.trim()
  if (extra) {
    parts.push(`Instrucciones adicionales del usuario: ${extra}`)
  }

  return parts.join(' ')
}

/**
 * Devuelve la URL base para las llamadas a Ollama.
 * Por defecto usa el proxy inverso `/ollama` (configurado en Nginx y en Vite),
 * lo que evita bloqueos de CORS y permite acceder desde cualquier IP de la red local.
 */
export function getOllamaBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_OLLAMA_URL as string | undefined)?.trim()
  if (envUrl) {
    return envUrl.replace(/\/$/, '')
  }

  return '/ollama'
}

/**
 * Ejecuta una petición HTTP hacia Ollama con respaldo automático a 127.0.0.1:11434
 * en caso de que la aplicación se sirva localmente sin proxy `/ollama`.
 */
async function fetchWithOllamaFallback(
  endpointPath: string,
  options?: RequestInit
): Promise<Response> {
  const primaryBase = getOllamaBaseUrl()
  const isLocalHost =
    typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname)

  try {
    const res = await fetch(`${primaryBase}${endpointPath}`, options)
    // Si el proxy /ollama no está montado (404) y estamos en localhost, reintenta directo contra Ollama
    if (primaryBase === '/ollama' && res.status === 404 && isLocalHost) {
      return await fetch(`http://127.0.0.1:11434${endpointPath}`, options)
    }
    return res
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err
    }
    if (primaryBase === '/ollama' && isLocalHost) {
      try {
        return await fetch(`http://127.0.0.1:11434${endpointPath}`, options)
      } catch {
        throw err
      }
    }
    throw err
  }
}

/**
 * Normaliza los parámetros de inferencia para garantizar rangos válidos
 * antes de enviarlos a la API de Ollama.
 */
export function sanitizeOllamaOptions(
  input?: Partial<OllamaGenerationOptions>
): OllamaGenerationOptions {
  const temperature = Number.isFinite(input?.temperature)
    ? Math.min(1.5, Math.max(0, Number(input?.temperature)))
    : DEFAULT_OLLAMA_OPTIONS.temperature

  const top_p = Number.isFinite(input?.top_p)
    ? Math.min(1, Math.max(0.1, Number(input?.top_p)))
    : DEFAULT_OLLAMA_OPTIONS.top_p

  const num_predict = Number.isFinite(input?.num_predict)
    ? Math.min(2048, Math.max(64, Math.round(Number(input?.num_predict))))
    : DEFAULT_OLLAMA_OPTIONS.num_predict

  return {
    temperature: Number(temperature.toFixed(2)),
    top_p: Number(top_p.toFixed(2)),
    num_predict,
    customSystemPrompt: typeof input?.customSystemPrompt === 'string'
      ? input.customSystemPrompt
      : DEFAULT_OLLAMA_OPTIONS.customSystemPrompt,
  }
}

/**
 * Consulta GET /api/tags en Ollama para listar todos los modelos locales disponibles.
 */
export async function listOllamaModels(): Promise<OllamaModelInfo[]> {
  let response: Response
  try {
    response = await fetchWithOllamaFallback('/api/tags', { method: 'GET' })
  } catch {
    throw new Error(
      'No se pudo conectar con Ollama local (127.0.0.1:11434). Verifica que el servicio esté ejecutándose con "ollama serve".'
    )
  }

  if (!response.ok) {
    throw new Error(`Error al consultar modelos locales de Ollama (HTTP ${response.status}).`)
  }

  const data = await response.json()
  return Array.isArray(data?.models) ? data.models : []
}

/**
 * Envía el historial conversacional a POST /api/chat de Ollama en modo streaming (NDJSON).
 * Decodifica cada fragmento UTF-8 de manera segura y notifica cada token mediante `onToken`.
 */
export async function streamOllamaChat(params: {
  model: string
  modelInfo?: OllamaModelInfo | null
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
  options?: Partial<OllamaGenerationOptions>
  onToken: (token: string) => void
  signal?: AbortSignal
}): Promise<OllamaChatResult> {
  const { model, modelInfo, messages, options, onToken, signal } = params
  const cleanOptions = sanitizeOllamaOptions(options)

  // Payload compatible con la API nativa /api/chat de Ollama
  const payload = {
    model,
    messages: [
      {
        role: 'system',
        content: buildSystemPrompt(model, modelInfo, cleanOptions.customSystemPrompt),
      },
      ...messages,
    ],
    stream: true,
    options: {
      temperature: cleanOptions.temperature,
      top_p: cleanOptions.top_p,
      num_predict: cleanOptions.num_predict,
    },
  }

  let response: Response
  try {
    response = await fetchWithOllamaFallback('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    })
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err
    }
    throw new Error(
      'No se pudo conectar con Ollama local (127.0.0.1:11434). Asegúrate de iniciar el servicio con "ollama serve".'
    )
  }

  if (!response.ok) {
    let detail = `Error de Ollama (HTTP ${response.status})`
    try {
      const errData = await response.json()
      if (errData?.error) {
        detail = `Error de Ollama: ${errData.error}`
      }
    } catch {
      // Ignora errores si el cuerpo de respuesta no es JSON
    }
    throw new Error(detail)
  }

  // Respaldo para entornos sin ReadableStream
  if (!response.body) {
    const data = await response.json()
    const content = data?.message?.content || ''
    if (content) onToken(content)
    return {
      content,
      model: data?.model || model,
      totalDurationMs:
        typeof data?.total_duration === 'number'
          ? Math.round(data.total_duration / 1_000_000)
          : undefined,
      evalCount: typeof data?.eval_count === 'number' ? data.eval_count : undefined,
    }
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  let fullContent = ''
  let resolvedModel = model
  let totalDurationMs: number | undefined
  let evalCount: number | undefined

  /** Procesa una línea NDJSON completa emitida por Ollama. */
  const processLine = (rawLine: string) => {
    const line = rawLine.trim()
    if (!line) return
    try {
      const parsed = JSON.parse(line)
      if (parsed?.error) {
        throw new Error(`Error de Ollama: ${parsed.error}`)
      }
      if (typeof parsed?.model === 'string' && parsed.model) {
        resolvedModel = parsed.model
      }
      const chunk = parsed?.message?.content
      if (chunk) {
        fullContent += chunk
        onToken(chunk)
      }
      // En el paquete final (done: true), Ollama entrega métricas reales de inferencia
      if (parsed?.done) {
        if (typeof parsed?.total_duration === 'number') {
          totalDurationMs = Math.round(parsed.total_duration / 1_000_000)
        }
        if (typeof parsed?.eval_count === 'number') {
          evalCount = parsed.eval_count
        }
      }
    } catch (parseErr) {
      if (parseErr instanceof Error && parseErr.message.startsWith('Error de Ollama:')) {
        throw parseErr
      }
    }
  }

  // Lectura progresiva del stream binario conservando caracteres UTF-8 multibyte
  while (true) {
    const { done, value } = await reader.read()
    if (done) {
      buffer += decoder.decode()
      break
    }

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const rawLine of lines) {
      processLine(rawLine)
    }
  }

  if (buffer.trim()) {
    processLine(buffer)
  }

  return {
    content: fullContent,
    model: resolvedModel,
    totalDurationMs,
    evalCount,
  }
}
