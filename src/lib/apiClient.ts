import type {
  ActivityEvent,
  Contact,
  Deal,
  DealPriority,
  DealStage,
} from "../data/crmData";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "REP";
  createdAt?: string;
}

export interface AnalyticsSummary {
  scope: "TEAM" | "PERSONAL";
  dealCount: number;
  openPipelineValue: number;
  wonRevenue: number;
  weightedForecast: number;
  winRate: number;
  totalAllValue: number;
  stageSummary: Array<{
    id: DealStage;
    label: string;
    probability: number;
    count: number;
    value: number;
    sharePct: number;
  }>;
  ownerBreakdown: Array<{
    ownerId: string;
    owner: string;
    dealCount: number;
    totalValue: number;
    wonValue: number;
  }>;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    code = "API_ERROR",
    details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string[]>;
  };
}

// Access token lives strictly in JS memory — NEVER persisted to localStorage or sessionStorage
let inMemoryAccessToken: string | null = null;
let inflightRefreshPromise: Promise<RefreshResult | null> | null = null;
let sessionExpiredHandler: (() => void) | null = null;

interface RefreshResult {
  user: AuthUser;
  accessToken: string;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function onSessionExpired(handler: (() => void) | null): void {
  sessionExpiredHandler = handler;
}

/**
 * Single-flight refresh: if multiple requests fail with 401 simultaneously,
 * only ONE POST /api/v1/auth/refresh is sent, and all callers await it.
 */
export async function refreshSessionOnce(): Promise<RefreshResult | null> {
  if (!inflightRefreshPromise) {
    inflightRefreshPromise = (async () => {
      try {
        const res = await fetch("/api/v1/auth/refresh", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });
        const payload = (await res.json().catch(() => null)) as
          | ApiEnvelope<RefreshResult>
          | null;

        if (!res.ok || !payload?.success || !payload.data?.accessToken) {
          inMemoryAccessToken = null;
          return null;
        }

        inMemoryAccessToken = payload.data.accessToken;
        return payload.data;
      } catch {
        inMemoryAccessToken = null;
        return null;
      } finally {
        inflightRefreshPromise = null;
      }
    })();
  }
  return inflightRefreshPromise;
}

interface RequestOptions extends RequestInit {
  skipAuthRefresh?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
  hasRetried = false,
): Promise<T> {
  const { skipAuthRefresh = false, headers, ...rest } = options;

  let response: Response;
  try {
    response = await fetch(path, {
      ...rest,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(inMemoryAccessToken
          ? { Authorization: `Bearer ${inMemoryAccessToken}` }
          : {}),
        ...headers,
      },
    });
  } catch {
    throw new ApiError(
      "Could not reach the server. Please check your connection and try again.",
      0,
      "NETWORK_ERROR",
    );
  }

  // On 401, attempt a single shared refresh and retry this request at most ONCE
  if (response.status === 401 && !skipAuthRefresh && !hasRetried) {
    const refreshed = await refreshSessionOnce();
    if (refreshed?.accessToken) {
      return apiRequest<T>(path, options, true);
    }
    sessionExpiredHandler?.();
    throw new ApiError("Your session expired. Please log in again.", 401, "SESSION_EXPIRED");
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiEnvelope<T>
    | null;

  if (!response.ok || !payload?.success || payload.data === undefined) {
    throw new ApiError(
      payload?.error?.message || `Request failed (${response.status})`,
      response.status,
      payload?.error?.code || "API_ERROR",
      payload?.error?.details,
    );
  }

  return payload.data;
}

export async function loginApi(email: string, password: string) {
  const data = await apiRequest<{ user: AuthUser; accessToken: string }>(
    "/api/v1/auth/login",
    {
      method: "POST",
      skipAuthRefresh: true,
      body: JSON.stringify({ email, password }),
    },
  );
  inMemoryAccessToken = data.accessToken;
  return data;
}

export async function logoutApi() {
  try {
    await apiRequest<{ loggedOut: boolean }>("/api/v1/auth/logout", {
      method: "POST",
      skipAuthRefresh: true,
    });
  } finally {
    inMemoryAccessToken = null;
  }
}

export async function fetchDealsApi(): Promise<Deal[]> {
  const data = await apiRequest<{ items: Deal[] }>("/api/v1/deals");
  return data.items;
}

export async function createDealApi(input: {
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
}): Promise<Deal> {
  return apiRequest<Deal>("/api/v1/deals", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateDealApi(
  dealId: string,
  patch: Partial<{
    title: string;
    company: string;
    value: number;
    stage: DealStage;
    priority: DealPriority;
    expectedClose: string;
    notes: string;
    ownerId: string;
  }>,
): Promise<Deal> {
  return apiRequest<Deal>(`/api/v1/deals/${encodeURIComponent(dealId)}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function deleteDealApi(dealId: string): Promise<{ deleted: boolean; id: string }> {
  return apiRequest<{ deleted: boolean; id: string }>(
    `/api/v1/deals/${encodeURIComponent(dealId)}`,
    { method: "DELETE" },
  );
}

export async function fetchContactsApi(): Promise<Contact[]> {
  const data = await apiRequest<{ items: Contact[] }>("/api/v1/contacts");
  return data.items;
}

export async function fetchActivitiesApi(): Promise<ActivityEvent[]> {
  const data = await apiRequest<{ items: ActivityEvent[] }>("/api/v1/activities");
  return data.items;
}

export async function fetchAnalyticsApi(): Promise<AnalyticsSummary> {
  return apiRequest<AnalyticsSummary>("/api/v1/analytics");
}
