import session from "express-session";
import MongoStore from "connect-mongo";
import dotenv from "dotenv";

dotenv.config();

export const isProduction =
  process.env.VERCEL === "1" || process.env.NODE_ENV?.trim().toLowerCase() === "production";

export const sessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
};

const sessionSecret = process.env.SESSION_SECRET;

if (isProduction && !sessionSecret) {
  throw new Error("SESSION_SECRET environment variable must be set in production");
}

const FOURTEEN_DAYS_SEC = 14 * 24 * 60 * 60;
const FOURTEEN_DAYS_MS = FOURTEEN_DAYS_SEC * 1000;

const sessionConfig = session({
  name: "app.sid",
  secret: sessionSecret || "mivra_dev_only_session_secret",
  proxy: isProduction,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    collection: "sessions",
    ttl: FOURTEEN_DAYS_SEC,
  }),
  cookie: {
    ...sessionCookieOptions,
    maxAge: FOURTEEN_DAYS_MS,
  },
});

export default sessionConfig;
