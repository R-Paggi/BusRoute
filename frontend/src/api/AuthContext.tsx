import React, { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "./client";

interface User {
  id: string;
  name: string;
  email: string;
  role: "PASSAGEIRO" | "GESTOR";
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "busroute_auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed.user);
      setToken(parsed.token);
    }
    setLoading(false);
  }, []);

  function persist(user: User, token: string) {
    setUser(user);
    setToken(token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }));
  }

  async function login(email: string, password: string) {
    const data = await apiRequest<{ user: User; token: string }>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    persist(data.user, data.token);
  }

  async function register(name: string, email: string, password: string) {
    const data = await apiRequest<{ user: User; token: string }>("/auth/register", {
      method: "POST",
      body: { name, email, password },
    });
    persist(data.user, data.token);
  }

  function logout() {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  return ctx;
}
