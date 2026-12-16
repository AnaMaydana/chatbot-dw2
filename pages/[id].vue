<template>
  <ChatWorkspace :chat-id="chatId" />
</template>

<script lang="ts" setup>
const route = useRoute();
const chatId = computed(() => String(route.params.id || ""));
</script>
