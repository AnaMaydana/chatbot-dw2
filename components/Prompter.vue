<template>
  <form class="w-full" @submit.prevent="emitSubmit">
    <div
      class="relative flex items-end gap-2 rounded-2xl border border-slate-300 bg-white px-3 py-2 shadow-sm focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all"
    >
      <label for="chat-prompt" class="sr-only">Escribe un mensaje a la IA</label>
      <textarea
        id="chat-prompt"
        ref="textareaRef"
        rows="1"
        class="block w-full max-h-40 resize-none border-0 bg-transparent py-1.5 px-1 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:ring-0 leading-relaxed"
        placeholder="Escribe un mensaje a la IA..."
        :disabled="loading"
        v-model="modelValue"
        @input="autoResize"
        @keydown.enter.exact.prevent="emitSubmit"
      />

      <button
        type="submit"
        :disabled="loading || !modelValue?.trim()"
        class="shrink-0 inline-flex items-center justify-center gap-x-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-colors"
        title="Enviar mensaje"
      >
        <PaperAirplaneIcon class="h-4 w-4 sm:h-5 sm:w-5" />
        <span class="hidden sm:inline">{{ loading ? "Enviando..." : "Enviar" }}</span>
      </button>
    </div>
    <p class="hidden sm:block text-center text-xs text-slate-400 mt-2">
      Pulsa Enter para enviar · Shift + Enter para saltar de línea
    </p>
  </form>
</template>

<script setup lang="ts">
import { PaperAirplaneIcon } from "@heroicons/vue/24/solid";

const props = defineProps<{
  loading?: boolean;
}>();

const modelValue = defineModel<string>({ default: "" });
const emit = defineEmits<{
  (e: "submit"): void;
}>();

const textareaRef = ref<HTMLTextAreaElement | null>(null);

const autoResize = () => {
  const el = textareaRef.value;
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
};

watch(modelValue, (val) => {
  if (!val && textareaRef.value) {
    textareaRef.value.style.height = "auto";
  } else {
    nextTick(autoResize);
  }
});

const emitSubmit = () => {
  if (props.loading || !modelValue.value?.trim()) return;
  emit("submit");
};
</script>
