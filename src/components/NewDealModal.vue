<script setup lang="ts">
import { Plus, X } from "lucide-vue-next";
import { ref } from "vue";
import { useRouter } from "vue-router";
import {
  OWNERS,
  STAGES,
  type DealPriority,
  type DealStage,
} from "../data/crmData";
import { useCrmStore } from "../stores/useCrmStore";

const store = useCrmStore();
const router = useRouter();

const title = ref("");
const company = ref("");
const contactName = ref("");
const contactEmail = ref("");
const value = ref(25000);
const stage = ref<DealStage>("lead");
const priority = ref<DealPriority>("Medium");
const owner = ref("Ayesha Khan");
const expectedClose = ref("Feb 28");
const notes = ref("");

const ownerOptions = OWNERS.filter((o) => o !== "All");

function handleCreate() {
  store.addDeal({
    title: title.value.trim(),
    company: company.value.trim(),
    contactName: contactName.value.trim() || "Primary Buyer",
    contactEmail: contactEmail.value.trim() || "buyer@company.com",
    value: Number(value.value) || 10000,
    stage: stage.value,
    priority: priority.value,
    owner: owner.value,
    expectedClose: expectedClose.value.trim() || "Mar 15",
    notes: notes.value.trim() || "Created via quick deal modal.",
  });

  title.value = "";
  company.value = "";
  contactName.value = "";
  contactEmail.value = "";
  value.value = 25000;
  stage.value = "lead";
  priority.value = "Medium";
  notes.value = "";
  store.newDealModalOpen = false;
  router.push("/pipeline");
}
</script>

<template>
  <div
    v-if="store.newDealModalOpen"
    role="dialog"
    aria-modal="true"
    aria-label="Create New Deal"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    @click="store.newDealModalOpen = false"
  >
    <div
      class="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0b101b]"
      @click.stop
    >
      <div class="mb-5 flex items-center justify-between">
        <div>
          <h2 class="text-lg font-bold text-slate-950 dark:text-white">
            Create New Deal
          </h2>
          <p class="text-xs text-slate-500">
            Add a new opportunity directly to your live Kanban pipeline
          </p>
        </div>
        <button
          type="button"
          aria-label="Close modal"
          class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300"
          @click="store.newDealModalOpen = false"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <form class="space-y-4" @submit.prevent="handleCreate">
        <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Deal Title *
            </label>
            <input
              v-model="title"
              type="text"
              required
              placeholder="Annual Platform License"
              class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
            />
          </div>
          <div>
            <label class="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Company *
            </label>
            <input
              v-model="company"
              type="text"
              required
              placeholder="Acme Corp"
              class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Contact Name
            </label>
            <input
              v-model="contactName"
              type="text"
              placeholder="Sarah Lin"
              class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
            />
          </div>
          <div>
            <label class="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Contact Email
            </label>
            <input
              v-model="contactEmail"
              type="email"
              placeholder="sarah@acme.io"
              class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
          <div>
            <label class="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Value (USD) *
            </label>
            <input
              v-model.number="value"
              type="number"
              min="1000"
              step="500"
              required
              class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
            />
          </div>

          <div>
            <label class="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Stage
            </label>
            <select
              v-model="stage"
              class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
            >
              <option v-for="s in STAGES" :key="s.id" :value="s.id">
                {{ s.label }}
              </option>
            </select>
          </div>

          <div class="col-span-2 sm:col-span-1">
            <label class="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Priority
            </label>
            <select
              v-model="priority"
              class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3.5">
          <div>
            <label class="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Owner
            </label>
            <select
              v-model="owner"
              class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
            >
              <option v-for="o in ownerOptions" :key="o" :value="o">
                {{ o }}
              </option>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Target Close
            </label>
            <input
              v-model="expectedClose"
              type="text"
              placeholder="Feb 28"
              class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
            />
          </div>
        </div>

        <div>
          <label class="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Notes
          </label>
          <textarea
            v-model="notes"
            rows="2"
            placeholder="Key requirements or next action..."
            class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
          />
        </div>

        <button
          type="submit"
          class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-500"
        >
          <Plus class="h-4 w-4" />
          Add Deal to Pipeline
        </button>
      </form>
    </div>
  </div>
</template>
