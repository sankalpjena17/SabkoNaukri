"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Role, User } from "@/types";
import { apiGet, ApiError } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, redirectTo?: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const clearAuthState = useCallback((redirectToLogin = false) => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    if (redirectToLogin) {
      router.push("/login");
    }
  }, [router]);

  const fetchUserProfile = useCallback(async (authToken: string): Promise<User | null> => {
    try {
      const profile = await apiGet<User>("/users/profile", authToken);
      setUser(profile);
      return profile;
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        clearAuthState(false);
      }
      return null;
    }
  }, [clearAuthState]);

  const refreshProfile = useCallback(async () => {
    if (!token) {
      return;
    }

    await fetchUserProfile(token);
  }, [token, fetchUserProfile]);

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      const storedToken = localStorage.getItem("token");
      if (!storedToken) {
        if (mounted) {
          setIsLoading(false);
        }
        return;
      }

      setToken(storedToken);
      await fetchUserProfile(storedToken);

      if (mounted) {
        setIsLoading(false);
      }
    };

    restoreSession();

    return () => {
      mounted = false;
    };
  }, [fetchUserProfile]);

  const login = useCallback(async (newToken: string, redirectTo?: string) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    const profile = await fetchUserProfile(newToken);
    const defaultRoute = profile?.role === Role.RECRUITER ? "/recruiter" : "/dashboard";
    router.push(redirectTo || defaultRoute);
  }, [fetchUserProfile, router]);

  const logout = useCallback(() => {
    clearAuthState(true);
  }, [clearAuthState]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        refreshProfile,
        isAuthenticated: Boolean(token),
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
