<script setup lang="ts">
import { ArrowUpRight, CheckCircle2, Filter, Search, X } from "lucide-vue-next";
import AnalyticsView from "./components/AnalyticsView.vue";
import ContactsTable from "./components/ContactsTable.vue";
import DealDetailDrawer from "./components/DealDetailDrawer.vue";
import KanbanBoard from "./components/KanbanBoard.vue";
import KpiStrip from "./components/KpiStrip.vue";
import NewDealModal from "./components/NewDealModal.vue";
import TopBar from "./components/TopBar.vue";
import { OWNERS, type DealPriority } from "./data/crmData";
import { useCrmStore } from "./stores/useCrmStore";

const store = useCrmStore();
const PRIORITIES: ("All" | DealPriority)[] = ["All", "High", "Medium", "Low"];
</script>

<template>
  <div
    class="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100"
  >
    <TopBar />

    <main class="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-7 sm:px-6 lg:px-8">
      <!-- KPIs & Stage Funnel -->
      <KpiStrip />

      <!-- Filter Bar -->
      <div
        class="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 sm:flex-row sm:items-center"
      >
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400"
          >
            <Filter class="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
            Owner:
          </span>
          <button
            v-for="owner in OWNERS"
            :key="owner"
            type="button"
            :class="[
              'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
              store.ownerFilter === owner
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300',
            ]"
            @click="store.ownerFilter = owner"
          >
            {{ owner === "All" ? "All Reps" : owner.split(" ")[0] }}
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="relative flex-1 sm:w-48 lg:hidden">
            <Search
              class="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            />
            <input
              v-model="store.searchQuery"
              type="search"
              placeholder="Search..."
              aria-label="Search deals"
              class="w-full rounded-lg border border-slate-200 bg-slate-50 py-1 pr-7 pl-8 text-xs outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950"
            />
            <button
              v-if="store.searchQuery"
              type="button"
              aria-label="Clear search"
              class="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400"
              @click="store.searchQuery = ''"
            >
              <X class="h-3 w-3" />
            </button>
          </div>

          <div
            v-if="store.activeView === 'pipeline'"
            class="flex items-center gap-1"
          >
            <button
              v-for="p in PRIORITIES"
              :key="p"
              type="button"
              :class="[
                'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                store.priorityFilter === p
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400',
              ]"
              @click="store.priorityFilter = p"
            >
              {{ p === "All" ? "Any Priority" : p }}
            </button>
          </div>
        </div>
      </div>

      <!-- Main Workspace View -->
      <KanbanBoard v-if="store.activeView === 'pipeline'" />
      <ContactsTable v-else-if="store.activeView === 'contacts'" />
      <AnalyticsView v-else />
    </main>

    <!-- Footer -->
    <footer
      class="mt-10 border-t border-slate-200/80 bg-white py-8 dark:border-slate-800/80 dark:bg-[#070a11]"
    >
      <div
        class="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8"
      >
        <div>
          <div class="flex items-center gap-2">
            <span
              class="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 font-mono text-[11px] font-bold text-white"
            >
              PC
            </span>
            <span class="text-sm font-semibold text-slate-950 dark:text-white">
              PulseCRM
            </span>
          </div>
          <p class="mt-1 text-xs text-slate-500">
            Vue 3 + TypeScript + Pinia B2B Sales CRM demo by Muhammad Tauseef.
            Drag deal cards across columns or click Prev/Next to see live KPIs
            recalculate.
          </p>
        </div>

        <div class="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
          <a
            href="https://muhammad-tauseef.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-sky-400"
          >
            Portfolio
            <ArrowUpRight class="h-3.5 w-3.5" />
          </a>
          <a
            href="https://github.com/muhammadtauseef205/pulsecrm-dashboard"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-sky-400"
          >
            GitHub Repo
            <ArrowUpRight class="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>

    <!-- Drawer, Modal & Toasts -->
    <DealDetailDrawer />
    <NewDealModal />

    <div
      v-if="store.toasts.length > 0"
      aria-live="polite"
      class="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-xs flex-col gap-2"
    >
      <div
        v-for="toast in store.toasts"
        :key="toast.id"
        class="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/95 px-4 py-2.5 text-xs font-medium text-slate-900 shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100"
      >
        <CheckCircle2 class="h-4 w-4 shrink-0 text-emerald-500" />
        <span>{{ toast.message }}</span>
      </div>
    </div>
  </div>
</template>
