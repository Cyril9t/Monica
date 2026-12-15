"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

const ACCESS_TOKEN_REFRESH_INTERVAL = 14 * 60 * 1000;

type AuthContextValue = {
  accessToken: string | null;
  isInitializing: boolean;
  setAccessToken: (token: string) => void;
  clearSession: () => void;
  refreshSession: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function getAccessToken(payload: unknown): string | undefined {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "accessToken" in payload &&
    typeof payload.accessToken === "string"
  ) {
    return payload.accessToken;
  }
}

function getResponseMessage(payload: unknown): string | undefined {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Unable to refresh your session.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessTokenState] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const sessionVersionRef = useRef(0);
  const refreshRequestRef = useRef<Promise<boolean> | null>(null);

  const setAccessToken = useCallback((token: string) => {
    sessionVersionRef.current += 1;
    setAccessTokenState(token);
  }, []);

  const clearSession = useCallback(() => {
    sessionVersionRef.current += 1;
    setAccessTokenState(null);
  }, []);

  const refreshSession = useCallback(async () => {
    if (refreshRequestRef.current) {
      return refreshRequestRef.current;
    }

    const requestVersion = sessionVersionRef.current;
    const request = (async () => {
      try {
        const response = await fetch("/api/auth/refresh", {
          method: "POST",
          cache: "no-store",
        });

        let responseBody: unknown;
        try {
          responseBody = await response.json();
        } catch {
          throw new Error("The server returned an unreadable refresh response.");
        }

        if (response.status === 401) {
          if (sessionVersionRef.current === requestVersion) {
            setAccessTokenState(null);
          }
          return false;
        }

        if (!response.ok) {
          throw new Error(
            getResponseMessage(responseBody) ?? "Unable to refresh your session.",
          );
        }

        const token = getAccessToken(responseBody);
        if (!token) {
          throw new Error("The refresh response did not include an access token.");
        }

        if (sessionVersionRef.current === requestVersion) {
          setAccessTokenState(token);
        }
        return true;
      } catch (error) {
        if (sessionVersionRef.current === requestVersion) {
          setAccessTokenState(null);
        }
        throw error instanceof Error
          ? error
          : new Error("Unable to refresh your session.");
      }
    })();

    refreshRequestRef.current = request;
    try {
      return await request;
    } finally {
      if (refreshRequestRef.current === request) {
        refreshRequestRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    void refreshSession().catch((error: unknown) => {
      if (active) {
        toast.error(getErrorMessage(error));
      }
    }).finally(() => {
      if (active) {
        setIsInitializing(false);
      }
    });

    return () => {
      active = false;
    };
  }, [refreshSession]);

  useEffect(() => {
    if (!accessToken) return;

    const timeout = window.setTimeout(() => {
      void refreshSession().catch((error: unknown) => {
        toast.error(getErrorMessage(error));
      });
    }, ACCESS_TOKEN_REFRESH_INTERVAL);

    return () => window.clearTimeout(timeout);
  }, [accessToken, refreshSession]);

  const value = useMemo(
    () => ({
      accessToken,
      isInitializing,
      setAccessToken,
      clearSession,
      refreshSession,
    }),
    [accessToken, isInitializing, setAccessToken, clearSession, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
