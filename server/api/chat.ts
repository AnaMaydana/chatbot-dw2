import { Ollama } from "ollama";

const SPANISH_SYSTEM_PROMPT = {
  role: "system",
  content:
    "Eres un asistente virtual útil y amable. Responde siempre en español de forma clara y bien estructurada, a menos que el usuario pida otro idioma.",
};

export default eventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const host = config.ollamaHost || "http://127.0.0.1:11434";
  const ollama = new Ollama({ host });

  const body = await readBody(event);
  const query = getQuery(event);

  const parsedMessages =
    typeof body === "string" ? JSON.parse(body) : body;

  const messages = Array.isArray(parsedMessages)
    ? parsedMessages.some((m) => m.role === "system")
      ? parsedMessages
      : [SPANISH_SYSTEM_PROMPT, ...parsedMessages]
    : [SPANISH_SYSTEM_PROMPT];

  const model = query["model"]?.toString();
  if (!model) {
    throw createError({
      statusCode: 400,
      statusMessage: "Debes seleccionar un modelo antes de enviar un mensaje.",
    });
  }

  try {
    const response = await ollama.chat({
      model,
      messages,
      stream: true,
    });

    const stream = new ReadableStream({
      async pull(controller) {
        try {
          const { value, done } = await response.next();
          if (done) {
            controller.close();
          } else if (value?.message?.content) {
            controller.enqueue(value.message.content);
          }
        } catch (streamErr) {
          controller.error(streamErr);
        }
      },
    });

    return sendStream(event, stream);
  } catch (err: any) {
    throw createError({
      statusCode: 502,
      statusMessage:
        err?.message ||
        `Error al comunicarse con Ollama (${host}). Verifica que el modelo esté disponible.`,
    });
  }
});
