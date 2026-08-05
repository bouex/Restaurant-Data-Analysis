import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth";
import { restaurantsRouter } from "./routes/restaurants";
import { rankingsRouter } from "./routes/rankings";
import { usersRouter } from "./routes/users";
import { feedRouter } from "./routes/feed";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.use("/auth", authRouter);
  app.use("/restaurants", restaurantsRouter);
  app.use("/rankings", rankingsRouter);
  app.use("/users", usersRouter);
  app.use("/feed", feedRouter);

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
