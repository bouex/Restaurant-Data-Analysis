import { Router } from "express";
import { z } from "zod";
import { Bucket } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { startRanking, stepRanking } from "../services/ranking";

export const rankingsRouter = Router();
rankingsRouter.use(requireAuth);

const startSchema = z.object({
  restaurantId: z.string(),
  bucket: z.nativeEnum(Bucket),
  note: z.string().max(500).optional(),
  visitedAt: z.string().datetime().optional(),
});

rankingsRouter.post("/start", async (req: AuthedRequest, res) => {
  const parsed = startSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { restaurantId, bucket, note, visitedAt } = parsed.data;

  const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
  if (!restaurant) return res.status(404).json({ error: "Restaurant not found" });

  try {
    const result = await startRanking(req.userId!, restaurantId, bucket, note, visitedAt);
    res.json(result);
  } catch (err) {
    const status = (err as { status?: number }).status ?? 500;
    res.status(status).json({ error: (err as Error).message });
  }
});

const compareSchema = z.object({
  sessionToken: z.string(),
  winner: z.enum(["new", "existing"]),
});

rankingsRouter.post("/compare", async (req: AuthedRequest, res) => {
  const parsed = compareSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { sessionToken, winner } = parsed.data;

  try {
    const result = await stepRanking(req.userId!, sessionToken, winner);
    res.json(result);
  } catch (err) {
    const status = (err as { status?: number }).status ?? 500;
    res.status(status).json({ error: (err as Error).message });
  }
});

rankingsRouter.get("/me", async (req: AuthedRequest, res) => {
  const entries = await prisma.listEntry.findMany({
    where: { userId: req.userId },
    include: { restaurant: true },
    orderBy: [{ bucket: "asc" }, { rank: "asc" }],
  });

  const grouped: Record<Bucket, typeof entries> = { LIKED: [], FINE: [], DISLIKED: [] };
  for (const entry of entries) grouped[entry.bucket].push(entry);

  res.json({ lists: grouped });
});
