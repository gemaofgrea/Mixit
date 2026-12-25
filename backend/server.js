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

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:5173",
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
}));

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(sessionMiddleware);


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

startServer();