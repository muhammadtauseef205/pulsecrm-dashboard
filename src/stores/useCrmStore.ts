import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import {
  INITIAL_ACTIVITIES,
  INITIAL_CONTACTS,
  INITIAL_DEALS,
  STAGES,
  formatCurrency,
  type ActivityEvent,
  type Contact,
  type Deal,
  type DealPriority,
  type DealStage,
} from "../data/crmData";

export type WorkspaceView = "pipeline" | "contacts" | "analytics";

export interface ToastNotice {
  id: number;
  message: string;
}

const THEME_KEY = "pulsecrm-theme";
const DEALS_KEY = "pulsecrm-deals-v1";
const ACTIVITIES_KEY = "pulsecrm-activities-v1";

function loadInitialTheme(): "dark" | "light" {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function loadSaved<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

let toastCounter = 0;

export const useCrmStore = defineStore("crm", () => {
  const theme = ref<"dark" | "light">(loadInitialTheme());
  const activeView = ref<WorkspaceView>("pipeline");
  const deals = ref<Deal[]>(loadSaved<Deal[]>(DEALS_KEY, INITIAL_DEALS));
  const contacts = ref<Contact[]>(INITIAL_CONTACTS);
  const activities = ref<ActivityEvent[]>(
    loadSaved<ActivityEvent[]>(ACTIVITIES_KEY, INITIAL_ACTIVITIES),
  );

  const searchQuery = ref("");
  const ownerFilter = ref<string>("All");
  const priorityFilter = ref<"All" | DealPriority>("All");
  const selectedDealId = ref<string | null>(null);
  const newDealModalOpen = ref(false);
  const toasts = ref<ToastNotice[]>([]);

  function notify(message: string) {
    toastCounter += 1;
    const id = toastCounter;
    toasts.value = [...toasts.value.slice(-2), { id, message }];
    globalThis.setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id);
    }, 2600);
  }

  function logActivity(
    text: string,
    actor: string,
    tone: ActivityEvent["tone"],
  ) {
    activities.value = [
      {
        id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        text,
        actor,
        timeLabel: "Just now",
        tone,
      },
      ...activities.value.slice(0, 14),
    ];
  }

  watch(
    deals,
    (next) => {
      try {
        window.localStorage.setItem(DEALS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
    },
    { deep: true },
  );

  watch(
    activities,
    (next) => {
      try {
        window.localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
    },
    { deep: true },
  );

  function toggleTheme() {
    const next = theme.value === "dark" ? "light" : "dark";
    theme.value = next;
    document.documentElement.classList.toggle("dark", next === "dark");
    document.documentElement.style.colorScheme = next;
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore storage errors
    }
  }

  function moveDealStage(dealId: string, nextStage: DealStage) {
    const target = deals.value.find((d) => d.id === dealId);
    if (!target || target.stage === nextStage) return;
    target.stage = nextStage;
    if (nextStage === "won") {
      target.expectedClose = "Closed";
    }
    const stageMeta = STAGES.find((s) => s.id === nextStage);
    const label = stageMeta?.label ?? nextStage;
    const tone: ActivityEvent["tone"] =
      nextStage === "won"
        ? "emerald"
        : nextStage === "proposal"
          ? "amber"
          : nextStage === "qualified"
            ? "violet"
            : "blue";
    logActivity(
      `Moved ${target.title} (${formatCurrency(target.value)}) to ${label}`,
      target.owner,
      tone,
    );
    notify(`${target.company} moved to ${label}`);
  }

  function stepDealStage(dealId: string, direction: -1 | 1) {
    const target = deals.value.find((d) => d.id === dealId);
    if (!target) return;
    const currentIdx = STAGES.findIndex((s) => s.id === target.stage);
    const nextIdx = currentIdx + direction;
    const nextStage = STAGES[nextIdx];
    if (nextStage) {
      moveDealStage(dealId, nextStage.id);
    }
  }

  function addDeal(payload: {
    title: string;
    company: string;
    contactName: string;
    contactEmail: string;
    value: number;
    stage: DealStage;
    priority: DealPriority;
    owner: string;
    expectedClose: string;
    notes: string;
  }) {
    const newDeal: Deal = {
      id: `deal-${Date.now()}`,
      ...payload,
      source: "Direct Entry",
    };
    deals.value = [newDeal, ...deals.value];
    logActivity(
      `Created deal ${newDeal.title} (${formatCurrency(newDeal.value)}) for ${newDeal.company}`,
      newDeal.owner,
      "blue",
    );
    notify(`Added ${newDeal.title} to pipeline`);
  }

  function updateDealNotes(dealId: string, notes: string) {
    const target = deals.value.find((d) => d.id === dealId);
    if (!target) return;
    target.notes = notes;
    notify("Deal notes saved");
  }

  function deleteDeal(dealId: string) {
    const target = deals.value.find((d) => d.id === dealId);
    if (!target) return;
    deals.value = deals.value.filter((d) => d.id !== dealId);
    if (selectedDealId.value === dealId) {
      selectedDealId.value = null;
    }
    notify(`Removed ${target.title}`);
  }

  function resetDemoData() {
    deals.value = INITIAL_DEALS.map((d) => ({ ...d }));
    activities.value = INITIAL_ACTIVITIES.map((a) => ({ ...a }));
    selectedDealId.value = null;
    searchQuery.value = "";
    ownerFilter.value = "All";
    priorityFilter.value = "All";
    notify("Demo CRM data reset");
  }

  const filteredDeals = computed<Deal[]>(() => {
    const q = searchQuery.value.trim().toLowerCase();
    return deals.value.filter((deal) => {
      if (ownerFilter.value !== "All" && deal.owner !== ownerFilter.value) {
        return false;
      }
      if (
        priorityFilter.value !== "All" &&
        deal.priority !== priorityFilter.value
      ) {
        return false;
      }
      if (q) {
        const hay = `${deal.title} ${deal.company} ${deal.contactName} ${deal.owner} ${deal.source}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  const filteredContacts = computed<Contact[]>(() => {
    const q = searchQuery.value.trim().toLowerCase();
    return contacts.value.filter((c) => {
      if (ownerFilter.value !== "All" && c.owner !== ownerFilter.value) {
        return false;
      }
      if (q) {
        const hay = `${c.name} ${c.role} ${c.company} ${c.email} ${c.status}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  const selectedDeal = computed<Deal | null>(() => {
    if (!selectedDealId.value) return null;
    return deals.value.find((d) => d.id === selectedDealId.value) ?? null;
  });

  const openPipelineValue = computed(() =>
    filteredDeals.value
      .filter((d) => d.stage !== "won")
      .reduce((sum, d) => sum + d.value, 0),
  );

  const wonRevenue = computed(() =>
    filteredDeals.value
      .filter((d) => d.stage === "won")
      .reduce((sum, d) => sum + d.value, 0),
  );

  const weightedForecast = computed(() =>
    Math.round(
      filteredDeals.value.reduce((sum, d) => {
        const meta = STAGES.find((s) => s.id === d.stage);
        const prob = (meta?.probability ?? 25) / 100;
        return sum + d.value * prob;
      }, 0),
    ),
  );

  const winRate = computed(() => {
    if (filteredDeals.value.length === 0) return 0;
    const wonCount = filteredDeals.value.filter((d) => d.stage === "won").length;
    return Math.round((wonCount / filteredDeals.value.length) * 100);
  });

  const totalAllValue = computed(() =>
    filteredDeals.value.reduce((sum, d) => sum + d.value, 0),
  );

  const stageSummary = computed(() =>
    STAGES.map((stage) => {
      const stageDeals = filteredDeals.value.filter((d) => d.stage === stage.id);
      const value = stageDeals.reduce((sum, d) => sum + d.value, 0);
      const sharePct =
        totalAllValue.value > 0
          ? Math.round((value / totalAllValue.value) * 100)
          : 0;
      return {
        ...stage,
        deals: stageDeals,
        count: stageDeals.length,
        value,
        sharePct,
      };
    }),
  );

  return {
    theme,
    activeView,
    deals,
    contacts,
    activities,
    searchQuery,
    ownerFilter,
    priorityFilter,
    selectedDealId,
    newDealModalOpen,
    toasts,
    filteredDeals,
    filteredContacts,
    selectedDeal,
    openPipelineValue,
    wonRevenue,
    weightedForecast,
    winRate,
    totalAllValue,
    stageSummary,
    toggleTheme,
    moveDealStage,
    stepDealStage,
    addDeal,
    updateDealNotes,
    deleteDeal,
    resetDemoData,
    notify,
  };
});
