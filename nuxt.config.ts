// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  devServer: {
    host: process.env.HOST || "172.25.4.236",
    port: Number(process.env.PORT) || 8080,
  },
  runtimeConfig: {
    ollamaHost: process.env.OLLAMA_HOST || "http://127.0.0.1:11434",
  },
  app: {
    head: {
      title: "Chat Ollama",
      htmlAttrs: {
        lang: "es",
      },
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1" },
      ],
    },
  },
  modules: ["@nuxt/ui"],
  ssr: false,
  tailwindcss: {
    cssPath: "~/assets/css/tailwind.css",
  },
});
