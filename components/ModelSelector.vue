<template>
  <div v-if="error" class="flex items-center gap-2 text-xs sm:text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
    <span class="truncate max-w-[160px] sm:max-w-xs" :title="error.statusMessage || error.message">
      Sin conexión con Ollama
    </span>
    <button
      type="button"
      @click="refresh()"
      class="shrink-0 font-semibold underline hover:text-red-800"
    >
      Reintentar
    </button>
  </div>

  <div
    v-else-if="pending"
    class="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs sm:text-sm text-slate-600"
  >
    <span>Cargando modelos...</span>
  </div>

  <Listbox as="div" v-model="model" v-else>
    <ListboxLabel class="sr-only">Cambiar modelo</ListboxLabel>
    <div class="relative">
      <ListboxButton
        class="inline-flex items-center gap-x-2 rounded-xl bg-indigo-600 px-3 py-2 text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors"
      >
        <BoltIcon class="h-4 w-4 shrink-0" aria-hidden="true" />
        <span class="text-xs sm:text-sm font-semibold max-w-[130px] sm:max-w-[220px] truncate">
          {{ model || "Seleccionar modelo" }}
        </span>
        <ChevronDownIcon class="h-4 w-4 shrink-0 text-indigo-100" aria-hidden="true" />
      </ListboxButton>

      <transition
        leave-active-class="transition ease-in duration-100"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <ListboxOptions
          class="absolute right-0 z-30 mt-2 w-[calc(100vw-1.5rem)] sm:w-96 max-w-sm max-h-80 overflow-y-auto origin-top-right divide-y divide-slate-200 rounded-xl bg-white shadow-xl ring-1 ring-black/5 focus:outline-none"
        >
          <li
            v-if="!availableModels.length"
            class="p-4 text-sm text-slate-500 text-center"
          >
            No hay modelos instalados en Ollama.
          </li>

          <ListboxOption
            as="template"
            v-for="item in availableModels"
            :key="item.name"
            :value="item.name"
            v-slot="{ active, selected }"
          >
            <li
              :class="[
                active ? 'bg-indigo-600 text-white' : 'text-slate-900',
                'cursor-pointer select-none p-3.5 text-sm transition-colors',
              ]"
            >
              <div class="flex flex-col">
                <div class="flex items-center justify-between gap-2">
                  <p :class="[selected ? 'font-semibold' : 'font-medium', 'truncate']">
                    {{ item.name }}
                  </p>
                  <span
                    v-if="selected"
                    :class="active ? 'text-white' : 'text-indigo-600'"
                  >
                    <CheckIcon class="h-5 w-5 shrink-0" aria-hidden="true" />
                  </span>
                </div>
                <div
                  v-if="item.details"
                  class="mt-2 flex flex-wrap gap-1.5"
                >
                  <span v-if="item.details.format" class="model-label">
                    <InformationCircleIcon class="h-3.5 w-3.5" />
                    {{ item.details.format }}
                  </span>
                  <span v-if="item.details.family" class="model-label">
                    <CpuChipIcon class="h-3.5 w-3.5" />
                    {{ item.details.family }}
                  </span>
                  <span v-if="item.details.parameter_size" class="model-label">
                    <AdjustmentsHorizontalIcon class="h-3.5 w-3.5" />
                    {{ item.details.parameter_size }}
                  </span>
                  <span v-if="item.details.quantization_level" class="model-label">
                    <CalculatorIcon class="h-3.5 w-3.5" />
                    {{ item.details.quantization_level }}
                  </span>
                </div>
              </div>
            </li>
          </ListboxOption>

          <li v-if="availableModels.length" class="bg-slate-50">
            <div class="p-3 grid grid-cols-2 gap-1.5">
              <span class="model-label-description">
                <InformationCircleIcon class="h-3.5 w-3.5 shrink-0" />
                Formato
              </span>
              <span class="model-label-description">
                <CpuChipIcon class="h-3.5 w-3.5 shrink-0" />
                Familia
              </span>
              <span class="model-label-description">
                <AdjustmentsHorizontalIcon class="h-3.5 w-3.5 shrink-0" />
                Parámetros
              </span>
              <span class="model-label-description">
                <CalculatorIcon class="h-3.5 w-3.5 shrink-0" />
                Cuantización
              </span>
            </div>
          </li>
        </ListboxOptions>
      </transition>
    </div>
  </Listbox>
</template>

<script setup lang="ts">
import {
  Listbox,
  ListboxButton,
  ListboxLabel,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/vue";
import {
  CheckIcon,
  ChevronDownIcon,
  InformationCircleIcon,
  CpuChipIcon,
  AdjustmentsHorizontalIcon,
  CalculatorIcon,
  BoltIcon,
} from "@heroicons/vue/20/solid";

interface OllamaModel {
  name: string;
  details?: {
    format?: string;
    family?: string;
    parameter_size?: string;
    quantization_level?: string;
  };
}

const { data: models, error, pending, refresh } = await useFetch<{
  models: OllamaModel[];
}>("/api/models");

const model = defineModel<string>();

const availableModels = computed(() => models.value?.models ?? []);

watch(
  availableModels,
  (list) => {
    if (!model.value && list.length > 0) {
      model.value = list[0].name;
    }
  },
  { immediate: true }
);
</script>
