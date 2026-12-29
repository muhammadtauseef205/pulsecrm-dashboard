<script setup lang="ts">
import { DollarSign, Layers, Target, Trophy } from "lucide-vue-next";
import { formatCurrency } from "../data/crmData";
import { useCrmStore } from "../stores/useCrmStore";

const store = useCrmStore();
</script>

<template>
  <section class="space-y-4">
    <!-- 4 Executive KPI Cards -->
    <div class="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
      <div
        class="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 sm:p-5"
      >
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Open Pipeline</span>
          <Layers class="h-4 w-4 text-sky-500" />
        </div>
        <p class="mt-2 font-mono text-2xl font-bold text-slate-950 dark:text-white">
          {{ formatCurrency(store.openPipelineValue) }}
        </p>
        <p class="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          {{ store.filteredDeals.filter((d) => d.stage !== "won").length }} active opportunities
        </p>
      </div>

      <div
        class="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 sm:p-5"
      >
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Weighted Forecast</span>
          <Target class="h-4 w-4 text-violet-500" />
        </div>
        <p class="mt-2 font-mono text-2xl font-bold text-slate-950 dark:text-white">
          {{ formatCurrency(store.weightedForecast) }}
        </p>
        <p class="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          Probability-adjusted revenue
        </p>
      </div>

      <div
        class="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 sm:p-5"
      >
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Closed Won</span>
          <DollarSign class="h-4 w-4 text-emerald-500" />
        </div>
        <p class="mt-2 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400">
          {{ formatCurrency(store.wonRevenue) }}
        </p>
        <p class="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          {{ store.filteredDeals.filter((d) => d.stage === "won").length }} signed contracts
        </p>
      </div>

      <div
        class="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 sm:p-5"
      >
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Win Rate</span>
          <Trophy class="h-4 w-4 text-amber-500" />
        </div>
        <p class="mt-2 font-mono text-2xl font-bold text-slate-950 dark:text-white">
          {{ store.winRate }}%
        </p>
        <p class="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          Across {{ store.filteredDeals.length }} tracked deals
        </p>
      </div>
    </div>

    <!-- Stage Revenue Distribution Bar -->
    <div
      class="rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 sm:px-5"
    >
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span class="font-semibold text-slate-800 dark:text-slate-200">
          Pipeline Stage Distribution
        </span>
        <div class="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
          <span
            v-for="stage in store.stageSummary"
            :key="stage.id"
            class="inline-flex items-center gap-1.5"
          >
            <span class="h-2 w-2 rounded-full" :class="stage.dotClass" />
            <span>{{ stage.label }}</span>
            <span class="font-mono font-semibold text-slate-700 dark:text-slate-300">
              {{ stage.sharePct }}%
            </span>
          </span>
        </div>
      </div>

      <div
        class="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
      >
        <div
          v-for="stage in store.stageSummary"
          :key="stage.id"
          :class="['h-full transition-all duration-500', stage.barClass]"
          :style="{ width: `${stage.sharePct}%` }"
          :title="`${stage.label}: ${formatCurrency(stage.value)} (${stage.sharePct}%)`"
        />
      </div>
    </div>
  </section>
</template>
