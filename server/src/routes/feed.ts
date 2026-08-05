import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";

export const feedRouter = Router();

feedRouter.get("/", requireAuth, async (req: AuthedRequest, res) => {
  const following = await prisma.follow.findMany({
    where: { followerId: req.userId },
    select: { followingId: true },
  });
  const actorIds = following.map((f) => f.followingId);

  const events = await prisma.activityEvent.findMany({
    where: { actorId: { in: actorIds } },
    include: {
      actor: { select: { id: true, username: true, name: true, avatarUrl: true } },
      restaurant: true,
      targetUser: { select: { id: true, username: true, name: true, avatarUrl: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  res.json({ events });
});
