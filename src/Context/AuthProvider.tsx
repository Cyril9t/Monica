"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { restoreCookieSession } from "@/lib/api";

export type AuthUser = { id: string; firstName: string; lastName: string; email: string; isVerified: boolean; isActive: boolean; createdAt: string };
type AuthContextValue = { user: AuthUser | null; isAuthenticated: boolean; isInitializing: boolean; setUser: (user: AuthUser | null) => void; clearSession: () => void; restoreSession: () => Promise<boolean> };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const clearSession = useCallback(() => setUser(null), []);

  const restoreSession = useCallback(async () => {
    if (!await restoreCookieSession()) { setUser(null); return false; }
    const response = await fetch("/api/auth/me", { credentials: "include", cache: "no-store" });
    if (!response.ok) { setUser(null); return false; }
    const payload = await response.json() as { user: AuthUser };
    setUser(payload.user);
    return true;
  }, []);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      void restoreSession().catch(() => setUser(null)).finally(() => { if (active) setIsInitializing(false); });
    });
    const onExpired = () => { clearSession(); router.replace("/login"); };
    window.addEventListener("auth-session-expired", onExpired);
    return () => { active = false; window.removeEventListener("auth-session-expired", onExpired); };
  }, [clearSession, restoreSession, router]);

  const value = useMemo(() => ({ user, isAuthenticated: Boolean(user), isInitializing, setUser, clearSession, restoreSession }), [user, isInitializing, clearSession, restoreSession]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider.");
  return context;
}
