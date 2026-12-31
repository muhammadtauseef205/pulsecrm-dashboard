import { defineStore } from "pinia";
import { computed, ref } from "vue";
import {
  STAGES,
  type ActivityEvent,
  type Contact,
  type Deal,
  type DealPriority,
  type DealStage,
} from "../data/crmData";
import {
  createDealApi,
  deleteDealApi,
  fetchActivitiesApi,
  fetchAnalyticsApi,
  fetchContactsApi,
  fetchDealsApi,
  loginApi,
  logoutApi,
  onSessionExpired,
  refreshSessionOnce,
  setAccessToken,
  updateDealApi,
  type AnalyticsSummary,
  type AuthUser,
} from "../lib/apiClient";

export type WorkspaceView = "pipeline" | "contacts" | "analytics";

export interface ToastNotice {
  id: number;
  message: string;
  tone?: "success" | "error";
}

const THEME_KEY = "pulsecrm-theme";
const LEGACY_CRM_STORAGE_KEYS = [
  "pulsecrm-deals-v1",
  "pulsecrm-activities-v1",
  "pulsecrm-contacts-v1",
];

function loadInitialTheme(): "dark" | "light" {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function purgeCrmLocalStorage() {
  if (typeof window === "undefined") return;
  try {
    for (const key of LEGACY_CRM_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors
  }
}

let toastCounter = 0;

export const useCrmStore = defineStore("crm", () => {
  const theme = ref<"dark" | "light">(loadInitialTheme());
  const activeView = ref<WorkspaceView>("pipeline");

  // Auth state (access token is kept strictly in apiClient memory, never localStorage)
  const user = ref<AuthUser | null>(null);
  const authReady = ref(false);
  const isAuthenticated = computed(() => user.value !== null);
  const isAdmin = computed(() => user.value?.role === "ADMIN");

  // CRM workspace state (loaded exclusively from the API)
  const deals = ref<Deal[]>([]);
  const contacts = ref<Contact[]>([]);
  const activities = ref<ActivityEvent[]>([]);
  const analytics = ref<AnalyticsSummary | null>(null);

  const loading = ref(false);
  const error = ref<string | null>(null);

  const searchQuery = ref("");
  const ownerFilter = ref<string>("All");
  const priorityFilter = ref<"All" | DealPriority>("All");
  const selectedDealId = ref<string | null>(null);
  const newDealModalOpen = ref(false);
  const toasts = ref<ToastNotice[]>([]);

  function notify(message: string, tone: "success" | "error" = "success") {
    toastCounter += 1;
    const id = toastCounter;
    toasts.value = [...toasts.value.slice(-2), { id, message, tone }];
    globalThis.setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id);
    }, 3000);
  }

  function clearAllCrmData() {
    user.value = null;
    setAccessToken(null);
    deals.value = [];
    contacts.value = [];
    activities.value = [];
    analytics.value = null;
    selectedDealId.value = null;
    newDealModalOpen.value = false;
    searchQuery.value = "";
    ownerFilter.value = "All";
    priorityFilter.value = "All";
    error.value = null;
    purgeCrmLocalStorage();
  }

  onSessionExpired(() => {
    clearAllCrmData();
  });

  function toggleTheme() {
    const next = theme.value === "dark" ? "light" : "dark";
    theme.value = next;
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", next === "dark");
      document.documentElement.style.colorScheme = next;
    }
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore storage errors
    }
  }

  async function loadWorkspaceData() {
    if (!user.value) return;
    loading.value = true;
    error.value = null;

    try {
      const [dealItems, contactItems, activityItems, summary] =
        await Promise.all([
          fetchDealsApi(),
          fetchContactsApi(),
          fetchActivitiesApi(),
          fetchAnalyticsApi(),
        ]);

      deals.value = dealItems;
      contacts.value = contactItems;
      activities.value = activityItems;
      analytics.value = summary;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Failed to load CRM workspace data";
    } finally {
      loading.value = false;
    }
  }

  async function refreshActivitiesAndAnalytics() {
    if (!user.value) return;
    try {
      const [activityItems, summary] = await Promise.all([
        fetchActivitiesApi(),
        fetchAnalyticsApi(),
      ]);
      activities.value = activityItems;
      analytics.value = summary;
    } catch {
      // Keep current snapshot if background refresh fails
    }
  }

  async function bootstrapSession() {
    if (authReady.value) return;
    purgeCrmLocalStorage();

    const session = await refreshSessionOnce();
    if (session?.user) {
      user.value = session.user;
      await loadWorkspaceData();
    } else {
      clearAllCrmData();
    }
    authReady.value = true;
  }

  async function login(email: string, password: string) {
    purgeCrmLocalStorage();
    const session = await loginApi(email, password);
    user.value = session.user;
    authReady.value = true;
    ownerFilter.value = "All";
    priorityFilter.value = "All";
    searchQuery.value = "";
    await loadWorkspaceData();
    notify(`Signed in as ${session.user.name}`);
  }

  async function logout() {
    try {
      await logoutApi();
    } catch {
      // Clear local state even if cookie already expired
    } finally {
      clearAllCrmData();
    }
    notify("Signed out cleanly");
  }

  /**
   * Optimistically moves a Kanban deal, then calls PATCH /api/v1/deals/:id.
   * If the API rejects the move, rolls the card back immediately and shows an error toast.
   */
  async function moveDealStage(dealId: string, nextStage: DealStage) {
    const target = deals.value.find((d) => d.id === dealId);
    if (!target || target.stage === nextStage) return;

    const prevStage = target.stage;
    const prevExpectedClose = target.expectedClose;

    target.stage = nextStage;
    if (nextStage === "won") {
      target.expectedClose = "Closed";
    }

    try {
      const updated = await updateDealApi(dealId, { stage: nextStage });
      const idx = deals.value.findIndex((d) => d.id === dealId);
      if (idx !== -1) {
        deals.value[idx] = updated;
      }
      const label = STAGES.find((s) => s.id === nextStage)?.label ?? nextStage;
      notify(`${updated.company} moved to ${label}`);
      void refreshActivitiesAndAnalytics();
    } catch (err) {
      // Roll back Kanban card to its previous stage on API rejection
      target.stage = prevStage;
      target.expectedClose = prevExpectedClose;
      const msg =
        err instanceof Error ? err.message : "Could not move deal stage";
      notify(`Move undone: ${msg}`, "error");
    }
  }

  async function stepDealStage(dealId: string, direction: -1 | 1) {
    const target = deals.value.find((d) => d.id === dealId);
    if (!target) return;
    const currentIdx = STAGES.findIndex((s) => s.id === target.stage);
    const nextStage = STAGES[currentIdx + direction];
    if (nextStage) {
      await moveDealStage(dealId, nextStage.id);
    }
  }

  async function addDeal(payload: {
    title: string;
    company: string;
    contactName: string;
    contactEmail: string;
    value: number;
    stage: DealStage;
    priority: DealPriority;
    expectedClose: string;
    notes: string;
    ownerId?: string;
  }) {
    const requestPayload = { ...payload };
    // Reps can never send ownerId (server enforces too)
    if (!isAdmin.value) {
      delete requestPayload.ownerId;
    }

    const created = await createDealApi(requestPayload);
    deals.value = [created, ...deals.value];
    notify(`Added ${created.title} to pipeline`);
    void refreshActivitiesAndAnalytics();
    return created;
  }

  async function updateDealNotes(dealId: string, notes: string) {
    try {
      const updated = await updateDealApi(dealId, { notes });
      const idx = deals.value.findIndex((d) => d.id === dealId);
      if (idx !== -1) {
        deals.value[idx] = updated;
      }
      notify("Deal notes saved");
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Failed to save notes",
        "error",
      );
    }
  }

  async function deleteDeal(dealId: string) {
    const target = deals.value.find((d) => d.id === dealId);
    if (!target) return;
    try {
      await deleteDealApi(dealId);
      deals.value = deals.value.filter((d) => d.id !== dealId);
      if (selectedDealId.value === dealId) {
        selectedDealId.value = null;
      }
      notify(`Removed ${target.title}`);
      void refreshActivitiesAndAnalytics();
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Failed to delete deal",
        "error",
      );
    }
  }

  // Dynamic list of unique owners visible in the current scope
  const availableOwners = computed(() => {
    const map = new Map<string, { id: string; name: string }>();
    for (const item of analytics.value?.ownerBreakdown ?? []) {
      map.set(item.ownerId, { id: item.ownerId, name: item.owner });
    }
    for (const deal of deals.value) {
      if (deal.ownerId && !map.has(deal.ownerId)) {
        map.set(deal.ownerId, { id: deal.ownerId, name: deal.owner });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  });

  const filteredDeals = computed<Deal[]>(() => {
    const q = searchQuery.value.trim().toLowerCase();
    return deals.value.filter((deal) => {
      if (
        isAdmin.value &&
        ownerFilter.value !== "All" &&
        deal.owner !== ownerFilter.value
      ) {
        return false;
      }
      if (
        priorityFilter.value !== "All" &&
        deal.priority !== priorityFilter.value
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${deal.title} ${deal.company} ${deal.contactName} ${deal.owner} ${deal.source}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  const filteredContacts = computed<Contact[]>(() => {
    const q = searchQuery.value.trim().toLowerCase();
    return contacts.value.filter((c) => {
      if (
        isAdmin.value &&
        ownerFilter.value !== "All" &&
        c.owner !== ownerFilter.value
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${c.name} ${c.role} ${c.company} ${c.email} ${c.status}`.toLowerCase();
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
    user,
    authReady,
    isAuthenticated,
    isAdmin,
    deals,
    contacts,
    activities,
    analytics,
    loading,
    error,
    searchQuery,
    ownerFilter,
    priorityFilter,
    selectedDealId,
    newDealModalOpen,
    toasts,
    availableOwners,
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
    bootstrapSession,
    loadWorkspaceData,
    login,
    logout,
    clearAllCrmData,
    moveDealStage,
    stepDealStage,
    addDeal,
    updateDealNotes,
    deleteDeal,
    notify,
  };
});
