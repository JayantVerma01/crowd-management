import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

export { dayjs };

export function dayBounds(tz: string, offsetDays = 0) {
  const start = dayjs().tz(tz).subtract(offsetDays, "day").startOf("day");
  return start.valueOf();
}

export const fmtTime = (ms: number, tz: string) => dayjs(ms).tz(tz).format("hh:mm A");
export const fmtHour = (ms: number, tz: string) => dayjs(ms).tz(tz).format("HH:mm");
export const fmtDateTime = (ms: number, tz: string) => dayjs(ms).tz(tz).format("DD MMM, hh:mm:ss A");

export function fmtDwell(min: number | null | undefined) {
  if (min == null) return "—";
  const total = Math.round(min * 60);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${String(s).padStart(2, "0")}s`;
  return `${s}s`;
}

export const fmtNumber = (n: number) => new Intl.NumberFormat("en-US").format(n);

export function pctDelta(cur: number | undefined, prev: number | undefined) {
  if (cur == null || prev == null) return null;
  if (prev === 0) return cur === 0 ? 0 : null;
  return ((cur - prev) / prev) * 100;
}

export function jwtExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function jwtUser(token: string): { name?: string; email?: string } {
  try {
    return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return {};
  }
}
