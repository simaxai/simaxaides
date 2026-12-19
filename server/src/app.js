import fs from "fs";
import path from "path";
import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { originGuard } from "./middleware/originGuard.js";
import { globalLimiter } from "./middleware/rateLimit.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import postRoutes from "./routes/posts.js";
import notificationRoutes from "./routes/notifications.js";
import reportRoutes from "./routes/reports.js";

export function createApp() {
  const app = express();

  // Behind load balancers / the Arena preview proxy: real client IPs for
  // rate limiting, correct secure-cookie behaviour.
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          imgSrc: ["'self'", "data:", "blob:"],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
        },
      },
      crossOriginResourcePolicy: { policy: "same-origin" },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    })
  );

  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || config.allowedOrigins.includes(origin)) return cb(null, true);
        cb(null, false);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: "32kb" }));
  app.use(cookieParser());
  app.use(originGuard);
  app.use(globalLimiter);

  // Uploaded media (user-generated, random filenames, image MIME only).
  app.use("/uploads", express.static(config.uploadsDir, { fallthrough: false, maxAge: "7d", index: false }));

  // Health check for load balancers and uptime probes.
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "simaxa", time: new Date().toISOString() });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/posts", postRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/reports", reportRoutes);

  app.use("/api", notFound);

  // Serve the built frontend when present (production / preview builds).
  if (fs.existsSync(path.join(config.distDir, "index.html"))) {
    app.use(express.static(config.distDir, { index: "index.html", maxAge: "1h", setHeaders(res, p) {
      if (p.endsWith(".html")) res.setHeader("Cache-Control", "no-cache");
    } }));
    app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
      res.sendFile(path.join(config.distDir, "index.html"));
    });
  }

  app.use(errorHandler);
  return app;
}

export default createApp;
