import express from "express";
import path from "node:path";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "../server/routers";

// This public game does not require OAuth or a database. Keeping the Vercel
// entrypoint independent from the full auth SDK prevents cold-start failures
// when those optional environment variables are absent.
const createContext = ({ req, res }: { req: express.Request; res: express.Response }) => ({
  req,
  res,
  user: null,
});

const app = express();
const publicDir = path.join(process.cwd(), "dist", "public");

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(
  "/api/trpc",
  createExpressMiddleware({
    router: appRouter,
    createContext,
    onError({ error, path, req }) {
      console.error(`[tRPC] ${req.method} ${path}:`, error);
    },
  })
);

// Vercel and proxy errors should always be JSON so tRPC can parse them safely.
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (res.headersSent) return;
  const message = error instanceof Error ? error.message : "Kesalahan server internal.";
  res.status(500).json({ error: { message, code: "INTERNAL_SERVER_ERROR" } });
});

app.use(express.static(publicDir));
app.get("*", (_req, res) => res.sendFile(path.join(publicDir, "index.html")));

export default app;
