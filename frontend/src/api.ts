import type { User } from "./types";

const API_BASE = "http://localhost:3001";

interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

interface MeResponse {
  user: User;
}

interface LeaderboardResponse {
  users: User[];
}

interface MessageResponse {
  message: string;
  user?: User;
}

export function setToken(token: string): void {
  document.cookie = `ludo_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}`;
}

export function getToken(): string | null {
  const match = document.cookie.match(/(?:^|; )ludo_token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function clearToken(): void {
  document.cookie = "ludo_token=; path=/; max-age=0";
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["x-auth-token"] = token;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...(options.headers as Record<string, string> | undefined),
    },
  });

  const data = (await response.json()) as T & { message?: string };

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export function signup(
  username: string,
  displayName: string,
  password: string,
): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ username, displayName, password }),
  });
}

export function login(username: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function fetchMe(): Promise<MeResponse> {
  return request<MeResponse>("/api/auth/me");
}

export function updateProfile(
  username: string,
  dob: string,
  password: string
): Promise<MessageResponse> {
  return request<MessageResponse>("/api/auth/profile", {
    method: "PUT",
    body: JSON.stringify({ username, dob, password }),
  });
}

export function fetchLeaderboard(): Promise<LeaderboardResponse> {
  return request<LeaderboardResponse>("/api/stats/leaderboard");
}
