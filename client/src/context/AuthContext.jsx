import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { attachAuthInterceptor } from "../api/axios";
import * as authApi from "../api/auth";
import * as usersApi from "../api/users";
import { useCart } from "./CartContext";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { clearCart } = useCart();

  useEffect(() => {
    attachAuthInterceptor({
      onUnauthorized: () => setUser(null),
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await authApi.me();
        if (!cancelled) setUser(res.data.user);
      } catch (e) {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAdmin: user?.role === "admin",
      async login(payload) {
        const res = await authApi.login(payload);
        setUser(res.data.user);
        return res;
      },
      async register(payload) {
        const res = await authApi.register(payload);
        setUser(res.data.user);
        return res;
      },
      async logout() {
        await authApi.logout();
        setUser(null);
        clearCart();
      },
      async deleteAccount(password) {
        const res = await usersApi.deleteAccount(password);
        setUser(null);
        clearCart();
        return res;
      },
    }),
    [user, loading, clearCart],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
