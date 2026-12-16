import { Ollama } from "ollama";

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const host = config.ollamaHost || "http://127.0.0.1:11434";
  const ollama = new Ollama({ host });

  try {
    return await ollama.list();
  } catch (err: any) {
    throw createError({
      statusCode: 503,
      statusMessage: `No se pudo conectar con Ollama (${host}). Verifica que el servicio esté ejecutándose.`,
    });
  }
});
