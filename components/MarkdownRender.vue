<template>
  <div
    class="markdown-body prose prose-slate prose-sm sm:prose-base max-w-none break-words"
    v-html="parsedContent"
  ></div>
</template>

<script setup lang="ts">
import { Marked } from "marked";
import { markedHighlight } from "@/helpers/marked-highlight/marked-highlight";
import hljs from "highlight.js";
import "highlight.js/styles/monokai-sublime.min.css";

const marked = new Marked(
  markedHighlight({
    langPrefix: "hljs language-",
    highlight(code: string) {
      return hljs.highlightAuto(code).value;
    },
  })
);

const props = defineProps({
  content: {
    type: String,
    required: true,
  },
});

const parsedContent = computed(() => {
  if (props.content) {
    return marked.parse(props.content) as string;
  }
  return "";
});
</script>
