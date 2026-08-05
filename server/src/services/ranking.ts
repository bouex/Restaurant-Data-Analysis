import jwt from "jsonwebtoken";
import { Bucket } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { env } from "../lib/env";

export const BUCKET_RANGES: Record<Bucket, [number, number]> = {
  LIKED: [6.9, 10.0],
  FINE: [3.4, 6.8],
  DISLIKED: [0.0, 3.3],
};

const RANK_GAP = 1000;
const SESSION_TTL = "15m";

export interface RankingSessionPayload {
  userId: string;
  restaurantId: string;
  bucket: Bucket;
  note?: string;
  visitedAt?: string;
  entryIds: string[]; // ascending by rank (best first), snapshotted when the session started
  low: number;
  high: number;
}

interface RankedEntry {
  id: string;
  rank: number;
  score: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function computeInsertionRank(entries: RankedEntry[], index: number): number {
  if (entries.length === 0) return RANK_GAP;
  if (index === 0) return entries[0].rank - RANK_GAP;
  if (index === entries.length) return entries[entries.length - 1].rank + RANK_GAP;
  return (entries[index - 1].rank + entries[index].rank) / 2;
}

export function computeScore(bucket: Bucket, entries: RankedEntry[], index: number): number {
  const [bottom, top] = BUCKET_RANGES[bucket];
  if (entries.length === 0) return round2((top + bottom) / 2);
  if (index === 0) return round2(Math.min(top, (top + entries[0].score) / 2));
  if (index === entries.length) {
    return round2(Math.max(bottom, (entries[entries.length - 1].score + bottom) / 2));
  }
  return round2((entries[index - 1].score + entries[index].score) / 2);
}

async function getSortedEntries(userId: string, bucket: Bucket): Promise<RankedEntry[]> {
  return prisma.listEntry.findMany({
    where: { userId, bucket },
    orderBy: { rank: "asc" },
    select: { id: true, rank: true, score: true },
  });
}

function signSession(payload: RankingSessionPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: SESSION_TTL });
}

export function decodeSession(token: string): RankingSessionPayload {
  return jwt.verify(token, env.jwtSecret) as RankingSessionPayload;
}

async function insertEntry(payload: RankingSessionPayload, index: number, orderedEntries: RankedEntry[]) {
  const rank = computeInsertionRank(orderedEntries, index);
  const score = computeScore(payload.bucket, orderedEntries, index);

  const entry = await prisma.listEntry.create({
    data: {
      userId: payload.userId,
      restaurantId: payload.restaurantId,
      bucket: payload.bucket,
      rank,
      score,
      note: payload.note,
      visitedAt: payload.visitedAt ? new Date(payload.visitedAt) : undefined,
    },
    include: { restaurant: true },
  });

  await prisma.activityEvent.create({
    data: {
      actorId: payload.userId,
      type: "RANKED_RESTAURANT",
      restaurantId: payload.restaurantId,
    },
  });

  return entry;
}

export type StartRankingResult =
  | { done: true; entry: Awaited<ReturnType<typeof insertEntry>> }
  | { done: false; sessionToken: string; compareEntryId: string; compareRestaurantId: string };

export async function startRanking(
  userId: string,
  restaurantId: string,
  bucket: Bucket,
  note?: string,
  visitedAt?: string
): Promise<StartRankingResult> {
  const existing = await prisma.listEntry.findUnique({
    where: { userId_restaurantId: { userId, restaurantId } },
  });
  if (existing) {
    throw Object.assign(new Error("Restaurant already ranked"), { status: 409 });
  }

  const entries = await getSortedEntries(userId, bucket);

  if (entries.length === 0) {
    const entry = await insertEntry({ userId, restaurantId, bucket, note, visitedAt, entryIds: [], low: 0, high: 0 }, 0, []);
    return { done: true, entry };
  }

  const payload: RankingSessionPayload = {
    userId,
    restaurantId,
    bucket,
    note,
    visitedAt,
    entryIds: entries.map((e) => e.id),
    low: 0,
    high: entries.length,
  };
  const mid = Math.floor((payload.low + payload.high) / 2);
  const compareEntry = await prisma.listEntry.findUniqueOrThrow({ where: { id: entries[mid].id } });

  return {
    done: false,
    sessionToken: signSession(payload),
    compareEntryId: compareEntry.id,
    compareRestaurantId: compareEntry.restaurantId,
  };
}

export async function stepRanking(
  userId: string,
  sessionToken: string,
  winner: "new" | "existing"
): Promise<StartRankingResult> {
  const payload = decodeSession(sessionToken);
  if (payload.userId !== userId) {
    throw Object.assign(new Error("Session does not belong to this user"), { status: 403 });
  }

  const orderedEntries = (
    await prisma.listEntry.findMany({
      where: { id: { in: payload.entryIds } },
      select: { id: true, rank: true, score: true },
    })
  ).sort((a, b) => payload.entryIds.indexOf(a.id) - payload.entryIds.indexOf(b.id));

  const mid = Math.floor((payload.low + payload.high) / 2);
  const nextLow = winner === "new" ? payload.low : mid + 1;
  const nextHigh = winner === "new" ? mid : payload.high;

  if (nextLow >= nextHigh) {
    const entry = await insertEntry(payload, nextLow, orderedEntries);
    return { done: true, entry };
  }

  const nextPayload: RankingSessionPayload = { ...payload, low: nextLow, high: nextHigh };
  const nextMid = Math.floor((nextLow + nextHigh) / 2);
  const compareEntryId = orderedEntries[nextMid].id;
  const compareEntry = await prisma.listEntry.findUniqueOrThrow({ where: { id: compareEntryId } });

  return {
    done: false,
    sessionToken: signSession(nextPayload),
    compareEntryId: compareEntry.id,
    compareRestaurantId: compareEntry.restaurantId,
  };
}

export async function crowdScore(restaurantId: string): Promise<{ average: number | null; count: number }> {
  const agg = await prisma.listEntry.aggregate({
    where: { restaurantId },
    _avg: { score: true },
    _count: { score: true },
  });
  return { average: agg._avg.score !== null ? round2(agg._avg.score) : null, count: agg._count.score };
}
