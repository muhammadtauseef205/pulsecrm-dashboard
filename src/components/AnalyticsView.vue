<script setup lang="ts">
import { Activity, Award, TrendingUp } from "lucide-vue-next";
import { computed } from "vue";
import { formatCurrency } from "../data/crmData";
import { useCrmStore } from "../stores/useCrmStore";

const store = useCrmStore();

const repLeaderboard = computed(() => {
  if (store.analytics?.ownerBreakdown && store.analytics.ownerBreakdown.length > 0) {
    return store.analytics.ownerBreakdown
      .map((row) => ({
        name: row.owner,
        totalDeals: row.dealCount,
        won: row.wonValue,
        open: row.totalValue - row.wonValue,
      }))
      .sort((a, b) => b.won - a.won);
  }

  const owners = Array.from(new Set(store.deals.map((d) => d.owner)));
  return owners
    .map((rep) => {
      const repDeals = store.deals.filter((d) => d.owner === rep);
      const won = repDeals
        .filter((d) => d.stage === "won")
        .reduce((sum, d) => sum + d.value, 0);
      const open = repDeals
        .filter((d) => d.stage !== "won")
        .reduce((sum, d) => sum + d.value, 0);
      return {
        name: rep,
        totalDeals: repDeals.length,
        won,
        open,
      };
    })
    .sort((a, b) => b.won - a.won);
});

const maxStageValue = computed(() =>
  Math.max(1, ...store.stageSummary.map((s) => s.value)),
);

function dotColor(tone: string) {
  if (tone === "emerald") return "bg-emerald-500";
  if (tone === "amber") return "bg-amber-500";
  if (tone === "violet") return "bg-violet-500";
  return "bg-sky-500";
}
</script>

<template>
  <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
    <!-- Left Column: Funnel & Rep Leaderboard -->
    <div class="space-y-6 lg:col-span-7">
      <!-- Stage Value Funnel -->
      <div
        class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/75"
      >
        <div class="mb-4 flex items-center gap-2">
          <TrendingUp class="h-4 w-4 text-blue-600 dark:text-sky-400" />
          <h3 class="text-sm font-bold text-slate-950 dark:text-white">
            Revenue by Pipeline Stage
          </h3>
        </div>

        <div class="space-y-3.5">
          <div v-for="stage in store.stageSummary" :key="stage.id">
            <div class="mb-1.5 flex items-center justify-between text-xs">
              <span class="font-medium text-slate-700 dark:text-slate-300">
                {{ stage.label }}
                <span class="font-mono text-[11px] text-slate-400">
                  ({{ stage.count }} deals · {{ stage.probability }}% prob)
                </span>
              </span>
              <span class="font-mono font-bold text-slate-900 dark:text-white">
                {{ formatCurrency(stage.value) }}
              </span>
            </div>
            <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                :class="['h-full rounded-full transition-all duration-500', stage.barClass]"
                :style="{ width: `${Math.round((stage.value / maxStageValue) * 100)}%` }"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Team Leaderboard -->
      <div
        class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/75"
      >
        <div class="mb-4 flex items-center gap-2">
          <Award class="h-4 w-4 text-amber-500" />
          <h3 class="text-sm font-bold text-slate-950 dark:text-white">
            Account Owner Performance
          </h3>
        </div>

        <div class="space-y-3">
          <div
            v-for="(rep, index) in repLeaderboard"
            :key="rep.name"
            class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60"
          >
            <div class="flex items-center gap-3">
              <span
                class="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600/12 font-mono text-xs font-bold text-blue-700 dark:text-sky-300"
              >
                0{{ index + 1 }}
              </span>
              <div>
                <p class="text-sm font-semibold text-slate-900 dark:text-white">
                  {{ rep.name }}
                </p>
                <p class="text-[11px] text-slate-500">
                  {{ rep.totalDeals }} total deals assigned
                </p>
              </div>
            </div>

            <div class="flex items-center gap-4 text-right font-mono text-xs">
              <div>
                <p class="text-[10px] uppercase text-slate-400">Closed Won</p>
                <p class="font-bold text-emerald-600 dark:text-emerald-400">
                  {{ formatCurrency(rep.won) }}
                </p>
              </div>
              <div>
                <p class="text-[10px] uppercase text-slate-400">Open</p>
                <p class="font-bold text-slate-800 dark:text-slate-200">
                  {{ formatCurrency(rep.open) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Column: Live Activity Feed -->
    <div
      class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 lg:col-span-5"
    >
      <div class="mb-4 flex items-center gap-2">
        <Activity class="h-4 w-4 text-emerald-500" />
        <h3 class="text-sm font-bold text-slate-950 dark:text-white">
          Live Pipeline Activity
        </h3>
      </div>

      <ol class="space-y-4">
        <li
          v-for="event in store.activities"
          :key="event.id"
          class="relative flex items-start gap-3 text-xs"
        >
          <span
            class="mt-1.5 h-2 w-2 shrink-0 rounded-full"
            :class="dotColor(event.tone)"
          />
          <div class="min-w-0 flex-1">
            <p class="leading-relaxed text-slate-800 dark:text-slate-200">
              {{ event.text }}
            </p>
            <p class="mt-0.5 font-mono text-[10px] text-slate-400">
              {{ event.actor }} · {{ event.timeLabel }}
            </p>
          </div>
        </li>
      </ol>
    </div>
  </div>
</template>
