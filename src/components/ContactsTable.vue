<script setup lang="ts">
import { Building2, Check, Copy, Mail } from "lucide-vue-next";
import { ref } from "vue";
import { formatCurrency } from "../data/crmData";
import { useCrmStore } from "../stores/useCrmStore";

const store = useCrmStore();
const copiedEmail = ref<string | null>(null);

function dealTotalForCompany(company: string) {
  return store.deals
    .filter((d) => d.company === company)
    .reduce((sum, d) => sum + d.value, 0);
}

async function copyEmail(email: string) {
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    // ignore clipboard fallback
  }
  copiedEmail.value = email;
  store.notify(`Copied ${email}`);
  window.setTimeout(() => {
    if (copiedEmail.value === email) copiedEmail.value = null;
  }, 2000);
}

function statusPill(status: string) {
  if (status === "Active Client") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }
  if (status === "In Negotiation") {
    return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  }
  return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300";
}
</script>

<template>
  <div
    class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/75"
  >
    <div
      class="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-slate-800"
    >
      <div>
        <h3 class="text-base font-bold text-slate-950 dark:text-white">
          Account Contacts ({{ store.filteredContacts.length }})
        </h3>
        <p class="text-xs text-slate-500">
          Decision makers linked to active and closed pipeline deals
        </p>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full min-w-[680px] border-collapse text-left text-xs">
        <thead
          class="border-b border-slate-200/80 bg-slate-50/90 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60"
        >
          <tr>
            <th class="px-5 py-3">Contact</th>
            <th class="px-4 py-3">Company</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3">Account Value</th>
            <th class="px-4 py-3">Owner</th>
            <th class="px-5 py-3 text-right">Email</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200/70 dark:divide-slate-800/70">
          <tr
            v-for="contact in store.filteredContacts"
            :key="contact.id"
            class="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
          >
            <td class="px-5 py-3.5">
              <p class="font-semibold text-slate-900 dark:text-white">
                {{ contact.name }}
              </p>
              <p class="text-[11px] text-slate-500">{{ contact.role }}</p>
            </td>
            <td class="px-4 py-3.5">
              <span class="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                <Building2 class="h-3.5 w-3.5 text-sky-500" />
                {{ contact.company }}
              </span>
            </td>
            <td class="px-4 py-3.5">
              <span
                :class="[
                  'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
                  statusPill(contact.status),
                ]"
              >
                {{ contact.status }}
              </span>
            </td>
            <td class="px-4 py-3.5 font-mono font-bold text-slate-900 dark:text-white">
              {{ formatCurrency(dealTotalForCompany(contact.company)) }}
            </td>
            <td class="px-4 py-3.5 text-slate-600 dark:text-slate-400">
              {{ contact.owner }}
            </td>
            <td class="px-5 py-3.5 text-right">
              <button
                type="button"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-700 hover:border-blue-500/50 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                @click="copyEmail(contact.email)"
              >
                <Mail class="h-3 w-3 text-sky-500" />
                <span>{{ contact.email }}</span>
                <Check
                  v-if="copiedEmail === contact.email"
                  class="h-3 w-3 text-emerald-500"
                />
                <Copy v-else class="h-3 w-3 text-slate-400" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
