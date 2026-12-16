<template>
  <div class="h-dvh w-full flex overflow-hidden bg-white text-slate-900">
    <!-- Mobile overlay backdrop -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] md:hidden"
      @click="sidebarOpen = false"
    />

    <!-- Sidebar (mobile slide-over drawer + desktop collapsible column) -->
    <div
      :class="[
        'fixed inset-y-0 left-0 z-40 w-72 max-w-[85vw] transform transition-transform duration-200 ease-in-out md:static md:z-auto md:transform-none md:transition-all',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        desktopSidebarOpen
          ? 'md:w-72 lg:w-80 md:shrink-0'
          : 'md:w-0 md:overflow-hidden',
      ]"
    >
      <ChatList
        :active-chat-id="currentChatId"
        @close="sidebarOpen = false"
        @new-chat="handleNewChat"
      />
    </div>

    <!-- Main Chat Area (full viewport height & remaining width) -->
    <div class="flex-1 flex flex-col min-w-0 h-full bg-white">
      <!-- Top Header -->
      <header
        class="shrink-0 h-14 sm:h-16 px-3 sm:px-6 border-b border-slate-200 bg-white/95 backdrop-blur flex items-center justify-between gap-2 z-20"
      >
        <div class="flex items-center gap-2 sm:gap-3 min-w-0">
          <!-- Mobile menu button -->
          <button
            type="button"
            class="md:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            aria-label="Abrir menú de conversaciones"
            @click="sidebarOpen = true"
          >
            <Bars3Icon class="h-6 w-6" />
          </button>

          <!-- Desktop sidebar collapse toggle -->
          <button
            type="button"
            class="hidden md:inline-flex p-2 -ml-1 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            :title="desktopSidebarOpen ? 'Ocultar panel lateral' : 'Mostrar panel lateral'"
            :aria-label="desktopSidebarOpen ? 'Ocultar panel lateral' : 'Mostrar panel lateral'"
            @click="desktopSidebarOpen = !desktopSidebarOpen"
          >
            <Bars3BottomLeftIcon class="h-5 w-5" />
          </button>

          <h1 class="text-sm sm:text-base font-semibold text-slate-800 truncate">
            {{ activeTitle }}
          </h1>
        </div>

        <div class="shrink-0">
          <ModelSelector v-model="selectedModel" />
        </div>
      </header>

      <!-- Scrollable Messages Container -->
      <main
        ref="chatBoxRef"
        id="chat-box"
        class="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-10 py-5 sm:py-6"
      >
        <div class="max-w-4xl mx-auto w-full min-h-full flex flex-col">
          <!-- Missing chat state for invalid /id -->
          <div
            v-if="notFoundChat"
            class="flex-1 flex flex-col items-center justify-center text-center py-12 px-4"
          >
            <div class="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <ChatBubbleLeftRightIcon class="h-7 w-7" />
            </div>
            <h2 class="text-xl sm:text-2xl font-bold text-slate-800">
              Conversación no encontrada
            </h2>
            <p class="text-sm sm:text-base text-slate-500 mt-2 max-w-md">
              Esta conversación no existe o fue eliminada. Puedes iniciar un nuevo chat cuando quieras.
            </p>
            <button
              type="button"
              @click="handleNewChat"
              class="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
            >
              <PlusIcon class="h-4 w-4" />
              Iniciar nuevo chat
            </button>
          </div>

          <!-- Welcome / Empty State -->
          <div
            v-else-if="chatContext.length === 0 && !loadingAnswer && !aiAnswer"
            class="flex-1 flex flex-col items-center justify-center py-8 px-2"
          >
            <div class="h-14 w-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md mb-5">
              <SparklesIcon class="h-7 w-7" />
            </div>
            <h2 class="text-center font-bold text-2xl sm:text-3xl text-slate-900">
              ¿En qué puedo ayudarte hoy?
            </h2>
            <p class="text-center text-sm sm:text-base text-slate-500 mt-2 max-w-lg">
              Escribe tu consulta abajo o elige una de las sugerencias rápidas para comenzar.
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-8 w-full">
              <button
                type="button"
                v-for="item in helpTextList"
                :key="item"
                @click="handleQuickPrompt(item)"
                class="text-left border border-slate-200 p-4 rounded-2xl bg-slate-50/70 hover:bg-indigo-50/60 hover:border-indigo-300 transition-all text-sm sm:text-base text-slate-700 font-medium shadow-sm"
              >
                {{ item }}
              </button>
            </div>
          </div>

          <!-- Messages List -->
          <ul v-else class="space-y-4 sm:space-y-5 pb-4">
            <li
              v-for="(chat, index) in chatContext"
              :key="chat.id || index"
              :class="[
                'flex',
                chat.role === 'user' ? 'justify-end' : 'justify-start',
              ]"
            >
              <!-- User Message -->
              <div
                v-if="chat.role === 'user'"
                class="max-w-[88%] sm:max-w-[78%] rounded-2xl rounded-br-md bg-indigo-600 text-white px-4 py-3 shadow-sm"
              >
                <div class="text-[11px] font-semibold uppercase tracking-wide text-indigo-100 mb-1">
                  Tú
                </div>
                <div class="text-sm sm:text-base whitespace-pre-wrap break-words leading-relaxed">
                  {{ chat.content }}
                </div>
              </div>

              <!-- AI Message -->
              <div
                v-else
                class="w-full max-w-[96%] sm:max-w-[88%] rounded-2xl rounded-bl-md bg-slate-50 border border-slate-200/90 px-4 sm:px-5 py-3.5 shadow-sm overflow-hidden"
              >
                <div class="flex items-center gap-2 mb-1.5">
                  <span class="h-6 w-6 rounded-lg bg-indigo-600 text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
                    IA
                  </span>
                  <span class="text-xs font-semibold text-slate-600">
                    Asistente IA
                  </span>
                </div>
                <MarkdownRender :content="chat.content" />
              </div>
            </li>

            <!-- Streaming / Loading AI Response -->
            <li v-if="loadingAnswer || aiAnswer" class="flex justify-start">
              <div class="w-full max-w-[96%] sm:max-w-[88%] rounded-2xl rounded-bl-md bg-slate-50 border border-slate-200/90 px-4 sm:px-5 py-3.5 shadow-sm overflow-hidden">
                <div class="flex items-center gap-2 mb-1.5">
                  <span class="h-6 w-6 rounded-lg bg-indigo-600 text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
                    IA
                  </span>
                  <span class="text-xs font-semibold text-slate-600">
                    Asistente IA
                  </span>
                  <svg
                    v-if="loadingAnswer || isStreaming"
                    aria-hidden="true"
                    class="w-4 h-4 text-slate-200 animate-spin fill-indigo-600"
                    viewBox="0 0 100 101"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                      fill="currentColor"
                    />
                    <path
                      d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                      fill="currentFill"
                    />
                  </svg>
                </div>

                <div v-if="loadingAnswer && !aiAnswer" class="text-sm text-slate-500">
                  Pensando respuesta...
                </div>
                <MarkdownRender v-else-if="aiAnswer" :content="aiAnswer" />
              </div>
            </li>
          </ul>

          <!-- Error Banner -->
          <div
            v-if="errorMessage"
            class="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3"
          >
            <span>{{ errorMessage }}</span>
            <button
              type="button"
              @click="errorMessage = ''"
              class="shrink-0 text-red-500 hover:text-red-700 font-semibold"
              aria-label="Cerrar aviso"
            >
              <XMarkIcon class="h-4 w-4" />
            </button>
          </div>
        </div>
      </main>

      <!-- Bottom Input Area -->
      <footer class="shrink-0 border-t border-slate-200 bg-white px-3 sm:px-6 lg:px-10 py-3 sm:py-4">
        <div class="max-w-4xl mx-auto w-full">
          <Prompter
            v-model="prompt"
            :loading="loadingAnswer || isStreaming"
            @submit="handleSend"
          />
        </div>
      </footer>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {
  Bars3Icon,
  Bars3BottomLeftIcon,
  SparklesIcon,
  ChatBubbleLeftRightIcon,
  PlusIcon,
  XMarkIcon,
} from "@heroicons/vue/24/outline";
import { v4 as uuidv4 } from "uuid";
import { useChatContext } from "../composables/useChatPrompt";
import type IChatContext from "../models/IChatContext";

const props = defineProps<{
  chatId?: string;
}>();

const {
  chatContext,
  addChatContextItem,
  prompt,
  getContextToString,
  resetPrompt,
  aiAnswer,
  loadingAnswer,
  selectedModel,
  restModel,
  sidebarOpen,
  saveChat,
  getChatById,
  resetAll,
} = useChatContext<IChatContext>();

const desktopSidebarOpen = ref(true);
const currentChatId = ref("");
const isStreaming = ref(false);
const notFoundChat = ref(false);
const errorMessage = ref("");
const chatBoxRef = ref<HTMLElement | null>(null);

const helpTextList = [
  "Cuéntame un chiste",
  "Escribe un ejemplo en JavaScript",
  "Escribe un cuento corto para niños",
];

const activeTitle = computed(() => {
  const firstUser = chatContext.value.find((m) => m.role === "user");
  if (firstUser?.content) {
    const clean = firstUser.content.trim().replace(/\s+/g, " ");
    return clean.length > 42 ? `${clean.slice(0, 42)}...` : clean;
  }
  return "Chat Ollama";
});

const chatBoxScrollBottom = () => {
  nextTick(() => {
    const el = chatBoxRef.value;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  });
};

const loadConversation = (id?: string) => {
  chatContext.value = [];
  aiAnswer.value = "";
  errorMessage.value = "";
  notFoundChat.value = false;

  if (!id) {
    currentChatId.value = "";
    return;
  }

  currentChatId.value = id;
  const stored = getChatById(id);
  if (!stored) {
    notFoundChat.value = true;
    return;
  }

  if (stored.model) {
    restModel(stored.model);
  }

  try {
    const parsed = JSON.parse(stored.message);
    if (Array.isArray(parsed)) {
      chatContext.value = parsed;
    }
  } catch {
    notFoundChat.value = true;
  }

  chatBoxScrollBottom();
};

watch(
  () => props.chatId,
  (newId) => {
    loadConversation(newId);
  },
  { immediate: true }
);

const handleNewChat = () => {
  currentChatId.value = "";
  notFoundChat.value = false;
  errorMessage.value = "";
  resetAll();
};

const handleSend = async () => {
  const text = prompt.value?.trim();
  if (!text) return;
  if (loadingAnswer.value || isStreaming.value) return;

  if (!selectedModel.value) {
    errorMessage.value =
      "Por favor, selecciona un modelo arriba antes de enviar un mensaje.";
    return;
  }

  errorMessage.value = "";
  notFoundChat.value = false;

  if (!currentChatId.value) {
    currentChatId.value = uuidv4();
  }

  addChatContextItem({
    id: uuidv4(),
    role: "user",
    content: text,
  });

  saveChat(currentChatId.value, selectedModel.value, getContextToString());
  resetPrompt();
  chatBoxScrollBottom();

  loadingAnswer.value = true;
  isStreaming.value = true;
  aiAnswer.value = "";

  try {
    const response = await fetch(
      `/api/chat?model=${encodeURIComponent(selectedModel.value)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: getContextToString(),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      let friendlyMsg = "No se pudo obtener respuesta de Ollama.";
      try {
        const parsed = JSON.parse(errText);
        friendlyMsg = parsed.statusMessage || parsed.message || friendlyMsg;
      } catch {
        if (errText) friendlyMsg = errText;
      }
      throw new Error(friendlyMsg);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("El servidor no devolvió un flujo de respuesta válido.");
    }

    const decoder = new TextDecoder("utf-8");

    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        aiAnswer.value += decoder.decode();
        break;
      }
      if (loadingAnswer.value) {
        loadingAnswer.value = false;
      }
      aiAnswer.value += decoder.decode(value, { stream: true });
      chatBoxScrollBottom();
    }

    if (aiAnswer.value) {
      addChatContextItem({
        id: uuidv4(),
        role: "assistant",
        content: aiAnswer.value,
      });
      saveChat(currentChatId.value, selectedModel.value, getContextToString());
      chatBoxScrollBottom();
    }
  } catch (err: any) {
    errorMessage.value =
      err?.message || "Ocurrió un error al comunicarse con el servidor de IA.";
  } finally {
    loadingAnswer.value = false;
    isStreaming.value = false;
  }
};

const handleQuickPrompt = (qprompt: string) => {
  prompt.value = qprompt;
  handleSend();
};
</script>
