"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { API_URL } from "./config";
import { useAuth } from "./auth";
import type { AlertEvent, LiveOccupancy } from "./types";

export type LiveStatus = "connecting" | "live" | "offline";

export interface SiteLive {
  siteOccupancy: number;
  genderCount: { male: number; female: number };
  zones: Record<string, number>;
  ts: number;
}

interface LiveState {
  status: LiveStatus;
  bySite: Record<string, SiteLive>;
  alerts: AlertEvent[];
  unread: number;
  markRead: () => void;
}

const MAX_ALERTS = 150;
const Ctx = createContext<LiveState | null>(null);

export function LiveProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  const [status, setStatus] = useState<LiveStatus>("connecting");
  const [bySite, setBySite] = useState<Record<string, SiteLive>>({});
  const [alerts, setAlerts] = useState<AlertEvent[]>([]);
  const [unread, setUnread] = useState(0);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!token) return;
    const socket = io(API_URL, { transports: ["websocket"], auth: { token }, reconnectionDelayMax: 8000 });
    socketRef.current = socket;

    socket.on("connect", () => setStatus("live"));
    socket.on("disconnect", () => setStatus("offline"));
    socket.on("connect_error", () => setStatus("offline"));

    socket.on("live_occupancy", (d: LiveOccupancy) => {
      setBySite((prev) => {
        const cur = prev[d.siteId];
        return {
          ...prev,
          [d.siteId]: {
            siteOccupancy: d.siteOccupancy,
            genderCount: d.genderCount,
            zones: { ...(cur?.zones ?? {}), [d.zoneId]: d.zoneOccupancy },
            ts: d.ts,
          },
        };
      });
    });

    socket.on("alert", (a: AlertEvent) => {
      setAlerts((prev) => [a, ...prev].slice(0, MAX_ALERTS));
      setUnread((n) => n + 1);
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  const value = useMemo(
    () => ({ status, bySite, alerts, unread, markRead: () => setUnread(0) }),
    [status, bySite, alerts, unread],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLive() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useLive must be used inside LiveProvider");
  return c;
}
