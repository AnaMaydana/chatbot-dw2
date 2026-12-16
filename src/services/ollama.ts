export interface ChatMessage {
  id: string
  role: 'system' | 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface OllamaModelInfo {
  name: string
  size?: number
  details?: {
    family?: string
    parameter_size?: string
    quantization_level?: string
  }
}

export const SYSTEM_PROMPT =
  'Eres el asistente virtual de este sitio web desarrollado con Vue 3 y Tailwind CSS. Responde siempre en español, de forma clara, cordial y concisa.'

export function getOllamaBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_OLLAMA_URL as string | undefined)?.trim()
  if (envUrl) {
    return envUrl.replace(/\/$/, '')
  }

  // En localhost apunta directamente a http://localhost:11434; en acceso por red usa el proxy /ollama de Vite
  if (
    typeof window !== 'undefined' &&
    !['localhost', '127.0.0.1'].includes(window.location.hostname)
  ) {
    return '/ollama'
  }

  return 'http://localhost:11434'
}

async function fetchWithOllamaFallback(
  endpointPath: string,
  options?: RequestInit
): Promise<Response> {
  const primaryBase = getOllamaBaseUrl()
  try {
    return await fetch(`${primaryBase}${endpointPath}`, options)
  } catch (err: unknown) {
    // Si falla por CORS o red directa contra localhost:11434, reintenta mediante el proxy local de Vite
    if (primaryBase === 'http://localhost:11434') {
      try {
        return await fetch(`/ollama${endpointPath}`, options)
      } catch {
        throw err
      }
    }
    throw err
  }
}

/**
 * Consulta la API nativa de Ollama (/api/tags) para obtener los modelos locales disponibles.
 */
export async function listOllamaModels(): Promise<OllamaModelInfo[]> {
  let response: Response
  try {
    response = await fetchWithOllamaFallback('/api/tags', { method: 'GET' })
  } catch {
    throw new Error(
      'No se pudo conectar con Ollama en http://localhost:11434. Verifica que el servicio esté ejecutándose (ollama serve).'
    )
  }

  if (!response.ok) {
    throw new Error(`Error al consultar modelos de Ollama (HTTP ${response.status}).`)
  }

  const data = await response.json()
  return Array.isArray(data?.models) ? data.models : []
}

/**
 * Envía el historial de mensajes a la API nativa /api/chat de Ollama con soporte para streaming.
 */
export async function streamOllamaChat(params: {
  model: string
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
  onToken: (token: string) => void
  signal?: AbortSignal
}): Promise<string> {
  const { model, messages, onToken, signal } = params

  const payload = {
    model,
    messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
    stream: true,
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
      'No se pudo conectar con Ollama en http://localhost:11434. Asegúrate de iniciar el servicio con "ollama serve".'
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
      // ignora error al leer el cuerpo
    }
    throw new Error(detail)
  }

  if (!response.body) {
    const data = await response.json()
    const content = data?.message?.content || ''
    if (content) onToken(content)
    return content
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  let fullContent = ''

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
      const line = rawLine.trim()
      if (!line) continue
      try {
        const parsed = JSON.parse(line)
        if (parsed?.error) {
          throw new Error(`Error de Ollama: ${parsed.error}`)
        }
        const chunk = parsed?.message?.content
        if (chunk) {
          fullContent += chunk
          onToken(chunk)
        }
      } catch (parseErr) {
        if (parseErr instanceof Error && parseErr.message.startsWith('Error de Ollama:')) {
          throw parseErr
        }
      }
    }
  }

  if (buffer.trim()) {
    try {
      const parsed = JSON.parse(buffer.trim())
      const chunk = parsed?.message?.content
      if (chunk) {
        fullContent += chunk
        onToken(chunk)
      }
    } catch {
      // ignora fragmento incompleto final
    }
  }

  return fullContent
}
