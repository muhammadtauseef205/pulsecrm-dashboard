<script setup lang="ts">
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  GripVertical,
  User,
} from "lucide-vue-next";
import { ref } from "vue";
import {
  formatCurrency,
  type DealPriority,
  type DealStage,
} from "../data/crmData";
import { useCrmStore } from "../stores/useCrmStore";

const store = useCrmStore();
const draggedDealId = ref<string | null>(null);
const dragOverStage = ref<DealStage | null>(null);

function onDragStart(dealId: string) {
  draggedDealId.value = dealId;
}

function onDragLeave(stageId: DealStage) {
  if (dragOverStage.value === stageId) {
    dragOverStage.value = null;
  }
}

function onDragEnd() {
  draggedDealId.value = null;
  dragOverStage.value = null;
}

function onDrop(stageId: DealStage) {
  if (draggedDealId.value) {
    store.moveDealStage(draggedDealId.value, stageId);
  }
  draggedDealId.value = null;
  dragOverStage.value = null;
}

function priorityClass(priority: DealPriority) {
  if (priority === "High") {
    return "bg-rose-500/12 text-rose-600 dark:text-rose-300";
  }
  if (priority === "Medium") {
    return "bg-amber-500/12 text-amber-700 dark:text-amber-300";
  }
  return "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400";
}
</script>

<template>
  <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
    <div
      v-for="(column, colIdx) in store.stageSummary"
      :key="column.id"
      :class="[
        'flex min-h-[360px] flex-col rounded-2xl border p-3.5 transition-all',
        dragOverStage === column.id
          ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/20 dark:border-sky-400 dark:bg-sky-950/30'
          : 'border-slate-200/90 bg-slate-100/70 dark:border-slate-800/90 dark:bg-slate-900/50',
      ]"
      @dragover.prevent="dragOverStage = column.id"
      @dragleave="onDragLeave(column.id)"
      @drop.prevent="onDrop(column.id)"
    >
      <!-- Column Header -->
      <div class="mb-3 flex items-center justify-between gap-2 px-1">
        <div class="flex items-center gap-2">
          <span class="h-2.5 w-2.5 rounded-full" :class="column.dotClass" />
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            {{ column.label }}
          </h3>
          <span
            class="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 shadow-2xs dark:bg-slate-800 dark:text-slate-300"
          >
            {{ column.count }}
          </span>
        </div>

        <span class="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
          {{ formatCurrency(column.value) }}
        </span>
      </div>

      <!-- Cards -->
      <div class="flex flex-1 flex-col gap-2.5">
        <div
          v-if="column.deals.length === 0"
          class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/80 p-6 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500"
        >
          Drop a deal here
        </div>

        <article
          v-for="deal in column.deals"
          :key="deal.id"
          draggable="true"
          class="group cursor-grab rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-xs transition-all hover:border-blue-500/50 hover:shadow-md active:cursor-grabbing dark:border-slate-800 dark:bg-[#0f1523] dark:hover:border-sky-400/45"
          @dragstart="onDragStart(deal.id)"
          @dragend="onDragEnd()"
        >
          <div class="flex items-start justify-between gap-2">
            <span
              :class="[
                'rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold',
                priorityClass(deal.priority),
              ]"
            >
              {{ deal.priority }}
            </span>

            <div class="flex items-center gap-1">
              <span class="font-mono text-sm font-bold text-slate-950 dark:text-white">
                {{ formatCurrency(deal.value) }}
              </span>
              <GripVertical
                class="h-3.5 w-3.5 text-slate-300 dark:text-slate-600"
                aria-hidden="true"
              />
            </div>
          </div>

          <button
            type="button"
            class="mt-2 cursor-pointer text-left text-sm font-semibold text-slate-900 transition-colors hover:text-blue-600 dark:text-slate-100 dark:hover:text-sky-300"
            @click="store.selectedDealId = deal.id"
          >
            {{ deal.title }}
          </button>

          <p
            class="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <Building2 class="h-3 w-3 text-sky-500" />
            <span>{{ deal.company }}</span>
          </p>

          <div
            class="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800/80 dark:text-slate-400"
          >
            <span class="inline-flex items-center gap-1 truncate">
              <User class="h-3 w-3" />
              {{ deal.owner.split(" ")[0] }}
            </span>

            <span class="inline-flex items-center gap-1 font-mono">
              <Calendar class="h-3 w-3" />
              {{ deal.expectedClose }}
            </span>
          </div>

          <!-- Quick 1-Click Stage Controls (Great on Mobile & Desktop) -->
          <div class="mt-2.5 flex items-center justify-between gap-1.5">
            <button
              type="button"
              :disabled="colIdx === 0"
              aria-label="Move to previous stage"
              class="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-medium text-slate-600 transition-colors hover:border-blue-500/40 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-800 dark:text-slate-400"
              @click="store.stepDealStage(deal.id, -1)"
            >
              <ArrowLeft class="h-3 w-3" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              class="cursor-pointer rounded-lg px-2 py-1 text-[10px] font-semibold text-blue-600 hover:bg-blue-50 dark:text-sky-400 dark:hover:bg-sky-500/10"
              @click="store.selectedDealId = deal.id"
            >
              Details
            </button>

            <button
              type="button"
              :disabled="colIdx === store.stageSummary.length - 1"
              aria-label="Advance to next stage"
              class="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-medium text-slate-600 transition-colors hover:border-emerald-500/40 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-800 dark:text-slate-400"
              @click="store.stepDealStage(deal.id, 1)"
            >
              <span>Next</span>
              <ArrowRight class="h-3 w-3" />
            </button>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>
