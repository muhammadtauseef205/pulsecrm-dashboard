<script setup lang="ts">
import {
  Building2,
  Calendar,
  Mail,
  Save,
  Trash2,
  User,
  X,
} from "lucide-vue-next";
import { ref, watch } from "vue";
import { STAGES, formatCurrency } from "../data/crmData";
import { useCrmStore } from "../stores/useCrmStore";

const store = useCrmStore();
const draftNotes = ref("");

watch(
  () => store.selectedDeal,
  (deal) => {
    draftNotes.value = deal?.notes ?? "";
  },
  { immediate: true },
);
</script>

<template>
  <div
    v-if="store.selectedDeal"
    role="dialog"
    aria-modal="true"
    :aria-label="store.selectedDeal.title"
    class="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
    @click="store.selectedDealId = null"
  >
    <div
      class="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b101b]"
      @click.stop
    >
      <div
        class="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800"
      >
        <div>
          <p class="font-mono text-[11px] uppercase tracking-wider text-blue-600 dark:text-sky-400">
            {{ store.selectedDeal.source }} · {{ store.selectedDeal.priority }} Priority
          </p>
          <h2 class="mt-1 text-lg font-bold text-slate-950 dark:text-white">
            {{ store.selectedDeal.title }}
          </h2>
        </div>

        <button
          type="button"
          aria-label="Close deal details"
          class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300"
          @click="store.selectedDealId = null"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <div class="flex-1 space-y-5 overflow-y-auto px-5 py-5">
        <!-- Deal Value Card -->
        <div
          class="rounded-2xl border border-blue-500/25 bg-blue-50/70 p-4 dark:border-sky-400/20 dark:bg-sky-950/30"
        >
          <p class="text-xs text-slate-600 dark:text-slate-400">Deal Value</p>
          <p class="mt-1 font-mono text-3xl font-bold text-slate-950 dark:text-white">
            {{ formatCurrency(store.selectedDeal.value) }}
          </p>
        </div>

        <!-- Stage Selector Pills -->
        <div>
          <p class="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Pipeline Stage
          </p>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="stage in STAGES"
              :key="stage.id"
              type="button"
              :class="[
                'flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-all',
                store.selectedDeal.stage === stage.id
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
              ]"
              @click="store.moveDealStage(store.selectedDeal.id, stage.id)"
            >
              <span>{{ stage.label }}</span>
              <span class="font-mono text-[10px] opacity-80">
                {{ stage.probability }}%
              </span>
            </button>
          </div>
        </div>

        <!-- Key Account Metadata -->
        <dl
          class="space-y-2.5 rounded-2xl border border-slate-200 p-4 text-xs dark:border-slate-800"
        >
          <div class="flex items-center justify-between">
            <dt class="inline-flex items-center gap-1.5 text-slate-500">
              <Building2 class="h-3.5 w-3.5" /> Company
            </dt>
            <dd class="font-semibold text-slate-900 dark:text-white">
              {{ store.selectedDeal.company }}
            </dd>
          </div>
          <div class="flex items-center justify-between">
            <dt class="inline-flex items-center gap-1.5 text-slate-500">
              <User class="h-3.5 w-3.5" /> Primary Contact
            </dt>
            <dd class="font-medium">{{ store.selectedDeal.contactName }}</dd>
          </div>
          <div class="flex items-center justify-between">
            <dt class="inline-flex items-center gap-1.5 text-slate-500">
              <Mail class="h-3.5 w-3.5" /> Email
            </dt>
            <dd class="font-mono text-blue-600 dark:text-sky-400">
              {{ store.selectedDeal.contactEmail }}
            </dd>
          </div>
          <div class="flex items-center justify-between">
            <dt class="inline-flex items-center gap-1.5 text-slate-500">
              <Calendar class="h-3.5 w-3.5" /> Target Close
            </dt>
            <dd class="font-mono">{{ store.selectedDeal.expectedClose }}</dd>
          </div>
          <div class="flex items-center justify-between">
            <dt class="text-slate-500">Account Owner</dt>
            <dd class="font-medium">{{ store.selectedDeal.owner }}</dd>
          </div>
        </dl>

        <!-- Editable Deal Notes -->
        <div>
          <label
            for="deal-notes"
            class="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-500"
          >
            Deal Notes
          </label>
          <textarea
            id="deal-notes"
            v-model="draftNotes"
            rows="4"
            class="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
          <button
            type="button"
            class="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-600 dark:bg-white dark:text-slate-950"
            @click="store.updateDealNotes(store.selectedDeal.id, draftNotes)"
          >
            <Save class="h-3.5 w-3.5" />
            Save Notes
          </button>
        </div>
      </div>

      <div
        class="flex items-center justify-between border-t border-slate-200 px-5 py-3.5 dark:border-slate-800"
      >
        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/30 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
          @click="store.deleteDeal(store.selectedDeal.id)"
        >
          <Trash2 class="h-3.5 w-3.5" />
          Delete Deal
        </button>

        <button
          type="button"
          class="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          @click="store.selectedDealId = null"
        >
          Done
        </button>
      </div>
    </div>
  </div>
</template>
