"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { SITE_KEY } from "./config";
import type { Site } from "./types";

interface SiteState {
  sites: Site[];
  site: Site | null;
  loading: boolean;
  error: string | null;
  select: (id: string) => void;
  reload: () => void;
}
const Ctx = createContext<SiteState | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [sites, setSites] = useState<Site[]>([]);
  const [siteId, setSiteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError(null);
    api
      .sites()
      .then((s) => {
        if (!live) return;
        setSites(s);
        const saved = localStorage.getItem(SITE_KEY);
        setSiteId(s.find((x) => x.siteId === saved)?.siteId ?? s[0]?.siteId ?? null);
      })
      .catch((e) => live && setError(e.message))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [nonce]);

  const select = useCallback((id: string) => {
    localStorage.setItem(SITE_KEY, id);
    setSiteId(id);
  }, []);
  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const site = useMemo(() => sites.find((s) => s.siteId === siteId) ?? null, [sites, siteId]);

  const value = useMemo(
    () => ({ sites, site, loading, error, select, reload }),
    [sites, site, loading, error, select, reload],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSite() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSite must be used inside SiteProvider");
  return c;
}
