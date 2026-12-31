import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatCurrency, INITIAL_DEALS } from "../../data/crmData";
import { getAccessToken, setAccessToken } from "../../lib/apiClient";
import { useCrmStore } from "../useCrmStore";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("useCrmStore (API-backed with rollback & clean logout)", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    setAccessToken("test-token");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    setAccessToken(null);
  });

  it("computes accurate pipeline KPIs and stage shares from loaded deals", () => {
    const store = useCrmStore();
    store.deals = INITIAL_DEALS.map((d) => ({ ...d }));

    const expectedOpen = INITIAL_DEALS.filter((d) => d.stage !== "won").reduce(
      (sum, d) => sum + d.value,
      0,
    );
    const expectedWon = INITIAL_DEALS.filter((d) => d.stage === "won").reduce(
      (sum, d) => sum + d.value,
      0,
    );

    expect(store.openPipelineValue).toBe(expectedOpen);
    expect(store.wonRevenue).toBe(expectedWon);
    expect(store.totalAllValue).toBe(expectedOpen + expectedWon);
    expect(store.winRate).toBe(Math.round((3 / INITIAL_DEALS.length) * 100));
  });

  it("undoes a Kanban move if the API rejects PATCH /api/v1/deals/:id", async () => {
    const store = useCrmStore();
    store.user = {
      id: "usr-ayesha",
      name: "Ayesha Khan",
      email: "ayesha@pulsecrm.dev",
      role: "REP",
    };
    store.deals = INITIAL_DEALS.map((d) => ({ ...d }));

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      jsonResponse(404, {
        success: false,
        error: { code: "DEAL_NOT_FOUND", message: "Deal not found" },
      }),
    );

    await store.moveDealStage("deal-101", "won");

    const deal = store.deals.find((d) => d.id === "deal-101");
    expect(deal?.stage).toBe("proposal");
    expect(deal?.expectedClose).toBe("Jan 18");
    expect(store.toasts.some((t) => t.tone === "error")).toBe(true);
  });

  it("clears all CRM data from store, memory token and localStorage on logout", async () => {
    const removedKeys: string[] = [];
    vi.stubGlobal("window", {
      localStorage: {
        removeItem: (k: string) => removedKeys.push(k),
        setItem: () => {},
        getItem: () => null,
      },
    });

    const store = useCrmStore();
    store.user = {
      id: "usr-admin",
      name: "Admin Manager",
      email: "admin@pulsecrm.dev",
      role: "ADMIN",
    };
    store.deals = INITIAL_DEALS.map((d) => ({ ...d }));
    store.contacts = [
      {
        id: "c-1",
        name: "Claire Bennett",
        role: "VP",
        company: "Northstar",
        email: "claire@northstarlog.io",
        status: "In Negotiation",
        owner: "Ayesha Khan",
        lastTouch: "2h ago",
      },
    ];
    store.activities = [
      { id: "a-1", text: "Test", actor: "Ayesha Khan", timeLabel: "now", tone: "blue" },
    ];

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      jsonResponse(200, { success: true, data: { loggedOut: true } }),
    );

    await store.logout();

    expect(store.user).toBeNull();
    expect(getAccessToken()).toBeNull();
    expect(store.deals).toHaveLength(0);
    expect(store.contacts).toHaveLength(0);
    expect(store.activities).toHaveLength(0);
    expect(store.analytics).toBeNull();
    expect(removedKeys).toContain("pulsecrm-deals-v1");
    expect(removedKeys).toContain("pulsecrm-activities-v1");

    vi.unstubAllGlobals();
  });

  it("formats USD currency cleanly", () => {
    expect(formatCurrency(48000)).toBe("$48,000");
    expect(formatCurrency(0)).toBe("$0");
  });
});
