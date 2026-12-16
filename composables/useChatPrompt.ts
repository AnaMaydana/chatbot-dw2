import type IChatContext from "../models/IChatContext";
import type { IStoredChat } from "../models/IChatContext";

const STORAGE_KEY = "chatList";

function readStoredChats(): IStoredChat[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .map((item: any) => {
        // Normalize legacy malformed entries where item.message was saved as an object
        const normalizedMessage =
          typeof item.message === "string"
            ? item.message
            : typeof item.message?.message === "string"
              ? item.message.message
              : "[]";
        return {
          id: String(item.id || ""),
          model: String(item.model || ""),
          title: item.title || extractTitle(normalizedMessage),
          message: normalizedMessage,
          updatedAt: item.updatedAt || Date.now(),
        };
      })
      .filter((item) => item.id);
  } catch {
    return [];
  }
}

function extractTitle(messageJson: string): string {
  try {
    const parsed = JSON.parse(messageJson);
    if (Array.isArray(parsed)) {
      const firstUser = parsed.find((m: any) => m.role === "user" && m.content);
      if (firstUser?.content) {
        const text = String(firstUser.content).trim().replace(/\s+/g, " ");
        return text.length > 48 ? `${text.slice(0, 48)}...` : text;
      }
    }
  } catch {
    // ignore parse error
  }
  return "Nueva conversación";
}

function writeStoredChats(list: IStoredChat[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (error) {
    console.error("Error al guardar el historial de chats:", error);
  }
}

export function useChatContext<T extends IChatContext = IChatContext>() {
  const prompt = ref("");
  const aiAnswer = ref("");
  const chatContext = ref<T[]>([]) as Ref<T[]>;
  const loadingAnswer = ref<boolean>(false);
  const selectedModel = useState<string>("selectedModel", () => "");
  const chatList = useState<IStoredChat[]>("chatList", () => readStoredChats());
  const sidebarOpen = useState<boolean>("sidebarOpen", () => false);

  const refreshChatList = () => {
    chatList.value = readStoredChats();
  };

  const resetPrompt = () => {
    prompt.value = "";
  };

  const addChatContextItem = (item: T) => {
    chatContext.value.push(item);
    aiAnswer.value = "";
  };

  const getContextToString = (): string => {
    return JSON.stringify(chatContext.value);
  };

  const toggleLoading = () => {
    loadingAnswer.value = !loadingAnswer.value;
  };

  const saveChat = (id: string, model: string, messagesJson: string) => {
    const current = readStoredChats();
    const title = extractTitle(messagesJson);
    const now = Date.now();
    const existingIndex = current.findIndex((item) => item.id === id);

    if (existingIndex !== -1) {
      current[existingIndex] = {
        ...current[existingIndex],
        model,
        title,
        message: messagesJson,
        updatedAt: now,
      };
      // Move updated chat to top
      const [updated] = current.splice(existingIndex, 1);
      current.unshift(updated);
    } else {
      current.unshift({
        id,
        model,
        title,
        message: messagesJson,
        updatedAt: now,
      });
    }

    chatList.value = current;
    writeStoredChats(current);
  };

  const getChatById = (id: string): IStoredChat | undefined => {
    const current = readStoredChats();
    chatList.value = current;
    return current.find((item) => item.id === id);
  };

  const deleteChat = (id: string) => {
    const updated = readStoredChats().filter((item) => item.id !== id);
    chatList.value = updated;
    writeStoredChats(updated);
    const route = useRoute();
    if (route.params.id === id) {
      chatContext.value = [];
      prompt.value = "";
      aiAnswer.value = "";
      navigateTo("/");
    }
  };

  const deleteAllChats = () => {
    chatList.value = [];
    writeStoredChats([]);
    chatContext.value = [];
    prompt.value = "";
    aiAnswer.value = "";
    sidebarOpen.value = false;
    const route = useRoute();
    if (route.params.id) {
      navigateTo("/");
    }
  };

  const resetAll = () => {
    chatContext.value = [];
    prompt.value = "";
    aiAnswer.value = "";
    sidebarOpen.value = false;
    const route = useRoute();
    if (route.params.id) {
      navigateTo("/");
    }
  };

  const restModel = (model: string) => {
    if (model) {
      selectedModel.value = model;
    }
  };

  return {
    resetPrompt,
    resetAll,
    addChatContextItem,
    getContextToString,
    prompt,
    chatContext,
    aiAnswer,
    loadingAnswer,
    toggleLoading,
    selectedModel,
    restModel,
    chatList,
    sidebarOpen,
    refreshChatList,
    saveChat,
    getChatById,
    deleteChat,
    deleteAllChats,
  };
}