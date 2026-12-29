<script setup lang="ts">
import {
  BarChart3,
  Kanban,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Sun,
  Users,
  X,
} from "lucide-vue-next";
import { useCrmStore, type WorkspaceView } from "../stores/useCrmStore";

const store = useCrmStore();

const NAV_TABS: { id: WorkspaceView; label: string; icon: typeof Kanban }[] = [
  { id: "pipeline", label: "Pipeline", icon: Kanban },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-slate-200/90 bg-white/85 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#090d16]/85"
  >
    <div
      class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
    >
      <!-- Brand -->
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-2.5">
          <span
            class="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 font-mono text-xs font-bold text-white shadow-sm"
          >
            PC
          </span>
          <span class="text-base font-semibold tracking-tight text-slate-950 dark:text-white">
            PulseCRM
          </span>
        </div>

        <!-- View Switcher -->
        <nav
          aria-label="Workspace Views"
          class="ml-2 hidden items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/90 md:flex"
        >
          <button
            v-for="tab in NAV_TABS"
            :key="tab.id"
            type="button"
            :class="[
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
              store.activeView === tab.id
                ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-sky-300'
                : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white',
            ]"
            @click="store.activeView = tab.id"
          >
            <component :is="tab.icon" class="h-3.5 w-3.5" aria-hidden="true" />
            <span>{{ tab.label }}</span>
          </button>
        </nav>
      </div>

      <!-- Search + Actions -->
      <div class="flex items-center gap-2">
        <div class="relative hidden w-56 lg:block">
          <Search
            class="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
          />
          <input
            v-model="store.searchQuery"
            type="search"
            placeholder="Search deals, companies..."
            aria-label="Search deals and contacts"
            class="w-full rounded-xl border border-slate-200 bg-slate-100/70 py-1.5 pr-8 pl-8.5 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
          <button
            v-if="store.searchQuery"
            type="button"
            aria-label="Clear search"
            class="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700"
            @click="store.searchQuery = ''"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          title="Reset demo data"
          aria-label="Reset demo data"
          class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-sky-300"
          @click="store.resetDemoData()"
        >
          <RotateCcw class="h-4 w-4" />
        </button>

        <button
          type="button"
          :aria-label="
            store.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          "
          class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          @click="store.toggleTheme()"
        >
          <Sun v-if="store.theme === 'dark'" class="h-4 w-4" />
          <Moon v-else class="h-4 w-4" />
        </button>

        <button
          type="button"
          class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/25 transition-colors hover:bg-blue-500"
          @click="store.newDealModalOpen = true"
        >
          <Plus class="h-4 w-4" aria-hidden="true" />
          <span>New Deal</span>
        </button>
      </div>
    </div>

    <!-- Mobile View Tabs -->
    <div
      class="flex border-t border-slate-200/80 px-4 py-2 dark:border-slate-800/80 md:hidden"
    >
      <div class="grid w-full grid-cols-3 gap-1.5">
        <button
          v-for="tab in NAV_TABS"
          :key="tab.id"
          type="button"
          :class="[
            'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors',
            store.activeView === tab.id
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-600 dark:bg-slate-900 dark:text-slate-400',
          ]"
          @click="store.activeView = tab.id"
        >
          <component :is="tab.icon" class="h-3.5 w-3.5" aria-hidden="true" />
          <span>{{ tab.label }}</span>
        </button>
      </div>
    </div>
  </header>
</template>
