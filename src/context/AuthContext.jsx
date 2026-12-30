/** @format */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getCurrentUser } from "../api/userApi";

const TOKEN_KEY = "token";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (fallbackUser = null) => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setUser(null);
      return null;
    }

    setLoading(true);
    try {
      const currentUser = await getCurrentUser();
      // Keep the login payload's id if an older backend profile response omits it.
      // Parking lock ownership depends on comparing this id with `lockedBy`.
      const mergedUser = currentUser
        ? { ...fallbackUser, ...currentUser, id: currentUser.id ?? currentUser._id ?? fallbackUser?.id ?? fallbackUser?._id }
        : fallbackUser;
      setUser(mergedUser ?? null);
      return mergedUser ?? null;
    } catch (error) {
      if (error.response?.status === 401) {
        setUser(null);
        setToken(null);
        return null;
      }
      if (fallbackUser) {
        setUser(fallbackUser);
        return fallbackUser;
      }
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const storedToken = localStorage.getItem(TOKEN_KEY) || null;
    setToken(storedToken);

    if (!storedToken) {
      setUser(null);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
      setLoading(false);
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  const login = useCallback(async (authResponse) => {
    const payload = authResponse?.data ?? authResponse ?? {};
    const nextToken = payload.token || payload.accessToken || payload.data?.token || payload.data?.accessToken;
    const fallbackUser = payload.user ?? payload.data?.user ?? null;
    if (!nextToken) throw new Error("Login succeeded, but no token was returned by the server.");

    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    return refreshUser(fallbackUser);
  }, [refreshUser]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  const value = useMemo(() => ({
    token,
    user,
    isAuthenticated: Boolean(token),
    loading,
    login,
    logout,
    refreshUser,
  }), [token, user, loading, login, logout, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside an AuthProvider");
  return context;
}
