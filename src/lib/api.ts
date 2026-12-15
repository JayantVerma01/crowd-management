import { API_URL, TOKEN_KEY } from "./config";
import type {
  DemographicsRes,
  DwellRes,
  EntryExitRes,
  FootfallRes,
  OccupancyRes,
  RangeBody,
  Site,
} from "./types";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;
export const setUnauthorizedHandler = (fn: UnauthorizedHandler | null) => {
  onUnauthorized = fn;
};

async function request<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (auth) {
    const token = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && auth) onUnauthorized?.();
    const msg =
      (data && (data.errorMessage || data.error || data.message)) ||
      (res.status === 401 ? "Invalid email or password." : `Request failed (${res.status})`);
    throw new ApiError(msg, res.status);
  }
  return data as T;
}

const post = <T>(path: string, body: unknown, auth = true) =>
  request<T>(path, { method: "POST", body: JSON.stringify(body) }, auth);

export const api = {
  login: (email: string, password: string) =>
    post<{ token: string }>("/api/auth/login", { email, password }, false),
  sites: () => request<Site[]>("/api/sites"),
  footfall: (b: RangeBody) => post<FootfallRes>("/api/analytics/footfall", b),
  dwell: (b: RangeBody) => post<DwellRes>("/api/analytics/dwell", b),
  occupancy: (b: RangeBody) => post<OccupancyRes>("/api/analytics/occupancy", b),
  demographics: (b: RangeBody) => post<DemographicsRes>("/api/analytics/demographics", b),
  entryExit: (b: RangeBody & { pageSize: number; pageNumber: number }) =>
    post<EntryExitRes>("/api/analytics/entry-exit", b),
};
