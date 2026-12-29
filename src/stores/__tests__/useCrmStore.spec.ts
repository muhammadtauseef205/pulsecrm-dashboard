import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";
import { formatCurrency, INITIAL_DEALS } from "../../data/crmData";
import { useCrmStore } from "../useCrmStore";

describe("useCrmStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("computes accurate initial pipeline KPIs and stage distribution", () => {
    const store = useCrmStore();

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

    const totalShare = store.stageSummary.reduce((s, st) => s + st.sharePct, 0);
    expect(totalShare).toBeGreaterThanOrEqual(99);
    expect(totalShare).toBeLessThanOrEqual(101);
  });

  it("recalculates won revenue, forecast, and activity log when moving a deal to Closed Won", () => {
    const store = useCrmStore();
    const initialWon = store.wonRevenue;
    const initialActivities = store.activities.length;

    store.moveDealStage("deal-101", "won");

    const moved = store.deals.find((d) => d.id === "deal-101");
    expect(moved?.stage).toBe("won");
    expect(moved?.expectedClose).toBe("Closed");
    expect(store.wonRevenue).toBe(initialWon + 48000);
    expect(store.activities.length).toBe(initialActivities + 1);
    expect(store.activities[0]?.text).toContain("Closed Won");
  });

  it("steps deal stages forward and backward without crossing boundaries", () => {
    const store = useCrmStore();

    // deal-104 starts in "lead" (index 0)
    store.stepDealStage("deal-104", -1);
    expect(store.deals.find((d) => d.id === "deal-104")?.stage).toBe("lead");

    store.stepDealStage("deal-104", 1);
    expect(store.deals.find((d) => d.id === "deal-104")?.stage).toBe("qualified");

    // deal-102 starts in "won" (last stage)
    store.stepDealStage("deal-102", 1);
    expect(store.deals.find((d) => d.id === "deal-102")?.stage).toBe("won");
  });

  it("adds a new deal and updates open pipeline & activity feed", () => {
    const store = useCrmStore();
    const beforeOpen = store.openPipelineValue;

    store.addDeal({
      title: "Enterprise SSO Upgrade",
      company: "Beacon Cloud",
      contactName: "Maya Chen",
      contactEmail: "maya@beaconcloud.io",
      value: 30000,
      stage: "proposal",
      priority: "High",
      owner: "Ayesha Khan",
      expectedClose: "Mar 10",
      notes: "Security review scheduled.",
    });

    expect(store.openPipelineValue).toBe(beforeOpen + 30000);
    expect(store.deals[0]?.company).toBe("Beacon Cloud");
    expect(store.activities[0]?.text).toContain("Beacon Cloud");
  });

  it("filters deals by owner, priority, and search query", () => {
    const store = useCrmStore();

    store.ownerFilter = "Ayesha Khan";
    expect(store.filteredDeals.every((d) => d.owner === "Ayesha Khan")).toBe(true);

    store.priorityFilter = "High";
    expect(store.filteredDeals.every((d) => d.priority === "High")).toBe(true);

    store.searchQuery = "northstar";
    expect(store.filteredDeals).toHaveLength(1);
    expect(store.filteredDeals[0]?.id).toBe("deal-101");
  });

  it("updates notes, deletes a deal, and resets demo data cleanly", () => {
    const store = useCrmStore();

    store.updateDealNotes("deal-101", "Updated legal redlines approved.");
    expect(store.deals.find((d) => d.id === "deal-101")?.notes).toBe(
      "Updated legal redlines approved.",
    );

    store.deleteDeal("deal-101");
    expect(store.deals.some((d) => d.id === "deal-101")).toBe(false);

    store.resetDemoData();
    expect(store.deals).toHaveLength(INITIAL_DEALS.length);
    expect(store.deals.some((d) => d.id === "deal-101")).toBe(true);
  });

  it("formats USD currency cleanly", () => {
    expect(formatCurrency(48000)).toBe("$48,000");
    expect(formatCurrency(0)).toBe("$0");
  });
});
