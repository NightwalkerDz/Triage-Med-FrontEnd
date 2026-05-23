"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { fetchMe, login as apiLogin, logout as apiLogout } from "@/lib/api";
import {
  clearAuth,
  getStoredUser,
  getToken,
  setAuth,
  type AuthUser,
} from "@/lib/auth-storage";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (identifiant: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PUBLIC_PATHS = ["/login"];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    const init = async () => {
      if (pathname === "/login") {
        clearAuth();
        setUser(null);
        setIsLoading(false);
        return;
      }

      const token = getToken();
      const stored = getStoredUser();
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      setUser(stored);
      try {
        const me = await fetchMe();
        setUser(me);
      } catch {
        clearAuth();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [pathname]);

  useEffect(() => {
    if (isLoading) return;
    if (!user && !isPublic) {
      router.replace("/login");
    }
    if (user && pathname === "/login") {
      router.replace("/dashboard");
    }
  }, [isLoading, user, isPublic, pathname, router]);

  const login = useCallback(
    async (identifiant: string, password: string) => {
      clearAuth();
      const { token, user: loggedUser } = await apiLogin(
        identifiant.trim(),
        password
      );
      setAuth(token, loggedUser);
      setUser(loggedUser);
      router.replace("/dashboard");
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      /* token may already be invalid */
    }
    clearAuth();
    setUser(null);
    router.push("/login");
  }, [router]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      logout,
    }),
    [user, isLoading, login, logout]
  );

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Chargement…</p>
      </div>
    );
  }

  if (!user && !isPublic) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Redirection…</p>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
