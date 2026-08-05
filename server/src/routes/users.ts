import { Router } from "express";
import { z } from "zod";
import { Bucket } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { requireAuth, optionalAuth, AuthedRequest } from "../middleware/auth";

export const usersRouter = Router();

function publicUser(user: { id: string; username: string; name: string; avatarUrl: string | null; bio: string | null }) {
  const { id, username, name, avatarUrl, bio } = user;
  return { id, username, name, avatarUrl, bio };
}

usersRouter.get("/search", requireAuth, async (req, res) => {
  const q = z.string().min(1).safeParse(req.query.q);
  if (!q.success) return res.status(400).json({ error: "q is required" });

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { username: { contains: q.data, mode: "insensitive" } },
        { name: { contains: q.data, mode: "insensitive" } },
      ],
    },
    take: 20,
  });
  res.json({ users: users.map(publicUser) });
});

usersRouter.get("/:id", optionalAuth, async (req: AuthedRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) return res.status(404).json({ error: "User not found" });

  const [followerCount, followingCount, isFollowing] = await Promise.all([
    prisma.follow.count({ where: { followingId: user.id } }),
    prisma.follow.count({ where: { followerId: user.id } }),
    req.userId
      ? prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: req.userId, followingId: user.id } },
        })
      : null,
  ]);

  res.json({ user: publicUser(user), followerCount, followingCount, isFollowing: !!isFollowing });
});

usersRouter.get("/:id/rankings", async (req, res) => {
  const entries = await prisma.listEntry.findMany({
    where: { userId: req.params.id },
    include: { restaurant: true },
    orderBy: [{ bucket: "asc" }, { rank: "asc" }],
  });

  const grouped: Record<Bucket, typeof entries> = { LIKED: [], FINE: [], DISLIKED: [] };
  for (const entry of entries) grouped[entry.bucket].push(entry);

  res.json({ lists: grouped });
});

usersRouter.post("/:id/follow", requireAuth, async (req: AuthedRequest, res) => {
  const targetId = req.params.id;
  if (targetId === req.userId) {
    return res.status(400).json({ error: "Cannot follow yourself" });
  }
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) return res.status(404).json({ error: "User not found" });

  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId: req.userId!, followingId: targetId } },
    create: { followerId: req.userId!, followingId: targetId },
    update: {},
  });
  await prisma.activityEvent.create({
    data: { actorId: req.userId!, type: "FOLLOWED_USER", targetUserId: targetId },
  });

  res.status(204).end();
});

usersRouter.delete("/:id/follow", requireAuth, async (req: AuthedRequest, res) => {
  await prisma.follow
    .delete({
      where: { followerId_followingId: { followerId: req.userId!, followingId: req.params.id } },
    })
    .catch(() => undefined);
  res.status(204).end();
});
