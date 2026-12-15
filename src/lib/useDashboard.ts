"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { dayBounds } from "./format";
import type { DemographicsRes, DwellRes, FootfallRes, OccupancyRes, Site } from "./types";

export interface DashboardData {
  dayStart: number;
  yesterdayStart: number;
  fetchedAt: number;
  footfall?: FootfallRes;
  footfallPrev?: FootfallRes;
  dwell?: DwellRes;
  dwellPrev?: DwellRes;
  occupancy?: OccupancyRes;
  demographics?: DemographicsRes;
}

const REFRESH_MS = 2 * 60 * 1000;

/** "Today" is the venue's own calendar day; "yesterday" is compared over the same elapsed window. */
export function useDashboard(site: Site | null) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const siteId = site?.siteId;
  const tz = site?.timezone;

  useEffect(() => {
    if (!siteId || !tz) return;
    let live = true;
    const run = async (initial: boolean) => {
      if (initial) { setLoading(true); setData(null); }
      const now = Date.now();
      const dayStart = dayBounds(tz);
      const yesterdayStart = dayBounds(tz, 1);
      const today = { siteId, fromUtc: dayStart, toUtc: now };
      const yest = { siteId, fromUtc: yesterdayStart, toUtc: now - 86_400_000 };
      const results = await Promise.allSettled([
        api.footfall(today), api.footfall(yest), api.dwell(today), api.dwell(yest),
        api.occupancy({ siteId, fromUtc: yesterdayStart, toUtc: now }), api.demographics(today),
      ]);
      if (!live) return;
      const val = <T,>(i: number) => (results[i].status === "fulfilled" ? (results[i] as PromiseFulfilledResult<T>).value : undefined);
      const failed = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
      setData({
        dayStart, yesterdayStart, fetchedAt: now,
        footfall: val<FootfallRes>(0), footfallPrev: val<FootfallRes>(1),
        dwell: val<DwellRes>(2), dwellPrev: val<DwellRes>(3),
        occupancy: val<OccupancyRes>(4), demographics: val<DemographicsRes>(5),
      });
      setError(failed.length ? (failed[0].reason?.message ?? "Some metrics failed to load.") : null);
      setLoading(false);
    };
    run(true);
    const id = setInterval(() => run(false), REFRESH_MS);
    return () => { live = false; clearInterval(id); };
  }, [siteId, tz, nonce]);

  const retry = useCallback(() => setNonce((n) => n + 1), []);
  return { data, loading, error, retry };
}
