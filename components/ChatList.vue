<template>
  <aside class="flex flex-col h-full w-full bg-slate-50 border-r border-slate-200 select-none">
    <!-- Top header -->
    <div class="shrink-0 p-3 sm:p-4 border-b border-slate-200 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2 min-w-0">
        <div class="h-8 w-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
          IA
        </div>
        <span class="font-bold text-slate-800 truncate">Chat Ollama</span>
      </div>
      <button
        type="button"
        class="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-800"
        aria-label="Cerrar menú"
        @click="$emit('close')"
      >
        <XMarkIcon class="h-5 w-5" />
      </button>
    </div>

    <!-- New chat button -->
    <div class="shrink-0 p-3">
      <button
        type="button"
        @click="handleNewChat"
        class="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
      >
        <PlusIcon class="h-4 w-4" />
        <span>Nuevo chat</span>
      </button>
    </div>

    <!-- Conversations list -->
    <div class="px-3 pb-1 flex items-center justify-between">
      <span class="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Conversaciones
      </span>
      <span v-if="chatList.length" class="text-xs text-slate-400">
        {{ chatList.length }}
      </span>
    </div>

    <div class="flex-1 overflow-y-auto px-2 py-1 space-y-1">
      <div
        v-if="chatList.length === 0"
        class="px-3 py-8 text-center text-sm text-slate-400"
      >
        No hay conversaciones todavía
      </div>

      <div
        v-for="item in chatList"
        :key="item.id"
        :class="[
          'group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-colors',
          item.id === activeId
            ? 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
            : 'text-slate-700 hover:bg-slate-200/70',
        ]"
        @click="goChat(item)"
      >
        <div class="flex items-start gap-2.5 min-w-0 flex-1">
          <ChatBubbleLeftRightIcon
            :class="[
              'h-4 w-4 mt-0.5 shrink-0',
              item.id === activeId ? 'text-indigo-600' : 'text-slate-400',
            ]"
          />
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium truncate">
              {{ item.title || "Nueva conversación" }}
            </p>
            <p class="text-xs text-slate-400 truncate mt-0.5">
              {{ item.model }}
            </p>
          </div>
        </div>

        <button
          type="button"
          class="shrink-0 p-1 rounded-lg text-slate-400 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-red-600 hover:bg-red-50 transition-all"
          title="Eliminar conversación"
          aria-label="Eliminar conversación"
          @click.stop="deleteChat(item.id)"
        >
          <TrashIcon class="h-4 w-4" />
        </button>
      </div>
    </div>

    <!-- Footer clear all -->
    <div v-if="chatList.length > 0" class="shrink-0 p-3 border-t border-slate-200">
      <button
        type="button"
        @click="handleDeleteAll"
        class="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
      >
        <TrashIcon class="h-4 w-4" />
        <span>Borrar historial</span>
      </button>
    </div>
  </aside>
</template>

<script lang="ts" setup>
import {
  PlusIcon,
  TrashIcon,
  XMarkIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/vue/24/outline";
import { useChatContext } from "../composables/useChatPrompt";
import type IChatContext from "../models/IChatContext";
import type { IStoredChat } from "../models/IChatContext";

const props = defineProps<{
  activeChatId?: string;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "new-chat"): void;
}>();

const {
  chatList,
  restModel,
  deleteChat,
  deleteAllChats,
  refreshChatList,
} = useChatContext<IChatContext>();

const route = useRoute();
const activeId = computed(
  () => props.activeChatId || String(route.params.id || "")
);

onMounted(() => {
  refreshChatList();
});

const goChat = (chat: IStoredChat) => {
  restModel(chat.model);
  emit("close");
  navigateTo("/" + chat.id);
};

const handleNewChat = () => {
  emit("new-chat");
  emit("close");
};

const handleDeleteAll = () => {
  deleteAllChats();
  emit("new-chat");
  emit("close");
};
</script>