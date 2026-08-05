import { getToken } from "../auth/storage";
import {
  ActivityEvent,
  AuthUser,
  PublicUser,
  RankedLists,
  Restaurant,
  StartRankingResult,
} from "./types";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => undefined);
  if (!res.ok) {
    throw new ApiError(res.status, body?.error ? JSON.stringify(body.error) : `Request failed (${res.status})`);
  }
  return body as T;
}

export const api = {
  register: (data: { email: string; password: string; username: string; name: string }) =>
    request<{ token: string; user: AuthUser }>("/auth/register", { method: "POST", body: JSON.stringify(data) }),

  login: (data: { email: string; password: string }) =>
    request<{ token: string; user: AuthUser }>("/auth/login", { method: "POST", body: JSON.stringify(data) }),

  me: () => request<{ user: AuthUser }>("/auth/me"),

  searchRestaurants: (params: { query?: string; city?: string; cuisine?: string }) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => !!v) as string[][]);
    return request<{ restaurants: Restaurant[] }>(`/restaurants?${qs.toString()}`);
  },

  getRestaurant: (id: string) =>
    request<{ restaurant: Restaurant; crowdScore: { average: number | null; count: number }; myEntry: unknown }>(
      `/restaurants/${id}`
    ),

  createRestaurant: (data: Omit<Restaurant, "id" | "googlePlaceId" | "photoUrl" | "googleRating" | "googleRatingCount" | "createdAt">) =>
    request<{ restaurant: Restaurant }>("/restaurants", { method: "POST", body: JSON.stringify(data) }),

  startRanking: (data: { restaurantId: string; bucket: "LIKED" | "FINE" | "DISLIKED"; note?: string }) =>
    request<StartRankingResult>("/rankings/start", { method: "POST", body: JSON.stringify(data) }),

  compareRanking: (data: { sessionToken: string; winner: "new" | "existing" }) =>
    request<StartRankingResult>("/rankings/compare", { method: "POST", body: JSON.stringify(data) }),

  myRankings: () => request<{ lists: RankedLists }>("/rankings/me"),

  userRankings: (userId: string) => request<{ lists: RankedLists }>(`/users/${userId}/rankings`),

  getUser: (userId: string) =>
    request<{ user: PublicUser; followerCount: number; followingCount: number; isFollowing: boolean }>(
      `/users/${userId}`
    ),

  searchUsers: (q: string) => request<{ users: PublicUser[] }>(`/users/search?q=${encodeURIComponent(q)}`),

  follow: (userId: string) => request<void>(`/users/${userId}/follow`, { method: "POST" }),

  unfollow: (userId: string) => request<void>(`/users/${userId}/follow`, { method: "DELETE" }),

  feed: () => request<{ events: ActivityEvent[] }>("/feed"),
};
