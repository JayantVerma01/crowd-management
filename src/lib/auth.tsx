"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api, setUnauthorizedHandler } from "./api";
import { TOKEN_KEY } from "./config";
import { jwtExpiry, jwtUser } from "./format";

interface AuthState {
  token: string | null;
  user: { name?: string; email?: string };
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: (reason?: "expired") => void;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem(TOKEN_KEY);
    const exp = t ? jwtExpiry(t) : null;
    if (t && (!exp || exp > Date.now())) setToken(t);
    else localStorage.removeItem(TOKEN_KEY);
    setReady(true);
  }, []);

  const logout = useCallback(
    (reason?: "expired") => {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      router.replace(reason === "expired" ? "/login?expired=1" : "/login");
    },
    [router],
  );

  // Any 401 from the API, or the token's own expiry, ends the session.
  useEffect(() => {
    setUnauthorizedHandler(() => logout("expired"));
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    if (!token) return;
    const exp = jwtExpiry(token);
    if (!exp) return;
    const id = setTimeout(() => logout("expired"), Math.max(exp - Date.now(), 0));
    return () => clearTimeout(id);
  }, [token, logout]);

  const login = useCallback(async (email: string, password: string) => {
    const { token: t } = await api.login(email, password);
    localStorage.setItem(TOKEN_KEY, t);
    setToken(t);
  }, []);

  const value = useMemo(
    () => ({ token, user: token ? jwtUser(token) : {}, ready, login, logout }),
    [token, ready, login, logout],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}
