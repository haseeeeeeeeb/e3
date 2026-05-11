import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  clearToken,
  fetchMe, 
  getToken,
  login as apiLogin,
  setToken,
  signup as apiSignup,
} from "../api";
import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  signup: (
    username: string,
    displayName: string,
    password: string,
  ) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface Props {
  children: ReactNode;
}

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshUser(): Promise<void> {
    const token = getToken();

    if (!token) {
      setUser(null);
      return;
    }

    const data = await fetchMe();
    setUser(data.user);
  }

  useEffect(() => {
    refreshUser()
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(username: string, password: string): Promise<void> {
    const data = await apiLogin(username, password);
    setToken(data.token);
    setUser(data.user);
  }

  async function signup(
    username: string,
    displayName: string,
    password: string,
  ): Promise<void> {
    const data = await apiSignup(username, displayName, password);
    setToken(data.token);
    setUser(data.user);
  }

  function logout(): void {
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return value;
}