export type Region = "BEIRUT" | "MOUNT_LEBANON" | "NORTH" | "SOUTH" | "BEKAA";
export type Bucket = "LIKED" | "FINE" | "DISLIKED";
export type ActivityType = "RANKED_RESTAURANT" | "FOLLOWED_USER";

export interface PublicUser {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  bio: string | null;
}

export interface AuthUser extends PublicUser {
  email: string;
}

export interface Restaurant {
  id: string;
  googlePlaceId: string | null;
  name: string;
  address: string;
  city: string;
  region: Region;
  lat: number;
  lng: number;
  cuisineTags: string[];
  priceLevel: number | null;
  phone: string | null;
  photoUrl: string | null;
  googleRating: number | null;
  googleRatingCount: number | null;
  createdAt: string;
}

export interface ListEntry {
  id: string;
  userId: string;
  restaurantId: string;
  bucket: Bucket;
  rank: number;
  score: number;
  note: string | null;
  visitedAt: string | null;
  createdAt: string;
  restaurant: Restaurant;
}

export type RankedLists = Record<Bucket, ListEntry[]>;

export type StartRankingResult =
  | { done: true; entry: ListEntry }
  | { done: false; sessionToken: string; compareEntryId: string; compareRestaurantId: string };

export interface ActivityEvent {
  id: string;
  actorId: string;
  type: ActivityType;
  restaurantId: string | null;
  targetUserId: string | null;
  createdAt: string;
  actor: PublicUser;
  restaurant: Restaurant | null;
  targetUser: PublicUser | null;
}
