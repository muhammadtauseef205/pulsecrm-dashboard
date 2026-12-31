import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  apiRequest,
  getAccessToken,
  onSessionExpired,
  setAccessToken,
} from "../apiClient";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("apiClient (in-memory token + single-flight 401 refresh & retry-once)", () => {
  beforeEach(() => {
    setAccessToken("expired-token");
    onSessionExpired(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    setAccessToken(null);
  });

  it("refreshes ONCE when several concurrent requests get 401 and retries each only once", async () => {
    let refreshCalls = 0;
    const attemptByPath = new Map<string, number>();

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);

      if (url === "/api/v1/auth/refresh") {
        refreshCalls += 1;
        await new Promise((r) => setTimeout(r, 15));
        return jsonResponse(200, {
          success: true,
          data: {
            user: {
              id: "usr-ayesha",
              name: "Ayesha Khan",
              email: "ayesha@pulsecrm.dev",
              role: "REP",
            },
            accessToken: "fresh-access-token",
          },
        });
      }

      const prev = attemptByPath.get(url) ?? 0;
      attemptByPath.set(url, prev + 1);

      if (prev === 0) {
        return jsonResponse(401, {
          success: false,
          error: { code: "INVALID_TOKEN", message: "Expired" },
        });
      }

      return jsonResponse(200, { success: true, data: { ok: url } });
    });

    const [a, b, c] = await Promise.all([
      apiRequest<{ ok: string }>("/api/v1/deals"),
      apiRequest<{ ok: string }>("/api/v1/contacts"),
      apiRequest<{ ok: string }>("/api/v1/activities"),
    ]);

    expect(refreshCalls).toBe(1);
    expect(getAccessToken()).toBe("fresh-access-token");
    expect(a.ok).toBe("/api/v1/deals");
    expect(b.ok).toBe("/api/v1/contacts");
    expect(c.ok).toBe("/api/v1/activities");
    expect(attemptByPath.get("/api/v1/deals")).toBe(2);
    expect(attemptByPath.get("/api/v1/contacts")).toBe(2);
    expect(attemptByPath.get("/api/v1/activities")).toBe(2);
  });

  it("retries at most once if the retried request STILL returns 401", async () => {
    let refreshCalls = 0;
    let dealCalls = 0;

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url === "/api/v1/auth/refresh") {
        refreshCalls += 1;
        return jsonResponse(200, {
          success: true,
          data: {
            user: {
              id: "usr-ayesha",
              name: "Ayesha Khan",
              email: "ayesha@pulsecrm.dev",
              role: "REP",
            },
            accessToken: "still-bad-token",
          },
        });
      }
      dealCalls += 1;
      return jsonResponse(401, {
        success: false,
        error: { code: "INVALID_TOKEN", message: "Rejected" },
      });
    });

    await expect(apiRequest("/api/v1/deals")).rejects.toMatchObject({
      status: 401,
    });
    expect(refreshCalls).toBe(1);
    expect(dealCalls).toBe(2); // Initial attempt + 1 retry only
  });
});
