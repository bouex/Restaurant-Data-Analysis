import { Router } from "express";
import { z } from "zod";
import { Region } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { optionalAuth, requireAuth, AuthedRequest } from "../middleware/auth";
import { crowdScore } from "../services/ranking";

export const restaurantsRouter = Router();

const searchSchema = z.object({
  query: z.string().trim().optional(),
  city: z.string().trim().optional(),
  cuisine: z.string().trim().optional(),
});

restaurantsRouter.get("/", async (req, res) => {
  const parsed = searchSchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { query, city, cuisine } = parsed.data;

  const restaurants = await prisma.restaurant.findMany({
    where: {
      ...(query ? { name: { contains: query, mode: "insensitive" } } : {}),
      ...(city ? { city: { equals: city, mode: "insensitive" } } : {}),
      ...(cuisine ? { cuisineTags: { has: cuisine } } : {}),
    },
    take: 50,
    orderBy: { name: "asc" },
  });

  res.json({ restaurants });
});

const createSchema = z.object({
  name: z.string().trim().min(1).max(120),
  address: z.string().trim().min(1).max(200),
  city: z.string().trim().min(1).max(80),
  region: z.nativeEnum(Region),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  cuisineTags: z.array(z.string().trim().min(1)).max(10).optional(),
  priceLevel: z.number().int().min(0).max(4).nullable().optional(),
  phone: z.string().trim().max(30).nullable().optional(),
});

restaurantsRouter.post("/", requireAuth, async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const restaurant = await prisma.restaurant.create({
    data: { ...parsed.data, cuisineTags: parsed.data.cuisineTags ?? [] },
  });
  res.status(201).json({ restaurant });
});

restaurantsRouter.get("/:id", optionalAuth, async (req: AuthedRequest, res) => {
  const restaurant = await prisma.restaurant.findUnique({ where: { id: req.params.id } });
  if (!restaurant) return res.status(404).json({ error: "Restaurant not found" });

  const crowd = await crowdScore(restaurant.id);
  const myEntry = req.userId
    ? await prisma.listEntry.findUnique({
        where: { userId_restaurantId: { userId: req.userId, restaurantId: restaurant.id } },
      })
    : null;

  res.json({ restaurant, crowdScore: crowd, myEntry });
});
