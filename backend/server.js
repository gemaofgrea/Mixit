import "dotenv/config";
import dns from "node:dns";
if (process.env.USE_PUBLIC_DNS === "true") {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import sessionMiddleware from "./config/session.js";

//Routers
import productsRouter from "./routes/product.js"
import adminRouter from "./routes/admin.js"
import userRouter from "./routes/user.js"
import orderRouter from "./routes/order.js"
import bannerRouter from "./routes/banner.js"
import contentRouter from "./routes/content.js"

const app = express();
const PORT = process.env.PORT || 4000;
const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
  // Use only if your deployment has exactly one trusted proxy hop.
  app.set("trust proxy", 1);
}

const allowedOrigins = Array.from(
  new Set(
    [
      process.env.CLIENT_URL,
      process.env.FRONTEND_URL,
      process.env.ADMIN_FRONTEND_URL,
      "https://mixit-237c.vercel.app",
      "https://mixit-jade.vercel.app",
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:5173",
    ]
      .filter(Boolean)
      .map((url) => url.trim().replace(/\/+$/, ""))
  )
);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
}));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(sessionMiddleware);

app.use(async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.get("/", (_req, res) => {
  res.status(200).json({ status: "ok", message: "MIVRA API running" });
});

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});


app.use("/api/v1/admin", adminRouter)
app.use("/api/v1/product", productsRouter)
app.use("/api/v1/user", userRouter)
app.use("/api/v1/order", orderRouter)
app.use("/api/v1/banner", bannerRouter)
app.use("/api/v1/content", contentRouter)

app.get("/test", (req, res) => {
  req.session.count = (req.session.count || 0) + 1;

  res.json({
    message: "Hello",
    count: req.session.count,
  });
});

app.use("/api", (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Centralized error handler (returns JSON for CORS/parse/unexpected errors)
app.use((err, req, res, _next) => {
  const status = err.status || (err.message === "Not allowed by CORS" ? 403 : 500);
  if (status >= 500) {
    console.error("Unhandled server error:", err);
  }
  res.status(status).json({
    message: status === 500 && isProduction ? "Internal server error" : err.message || "Internal server error",
  });
});

async function startServer() {
  try {
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;