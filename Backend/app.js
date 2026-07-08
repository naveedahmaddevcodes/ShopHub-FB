// src/app.js (REFACTORED)
// ============================================
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import routes from "./src/routes/index.js";
import { notFound, errorHandler } from "./src/middleware/errorMiddleware.js";

const app = express();

const normalizeOrigin = (value) => {
  if (!value) return "";

  try {
    const { protocol, host } = new URL(value);
    return `${protocol}//${host}`.replace(/\/$/, "");
  } catch {
    return value.replace(/\/$/, "");
  }
};

const configuredOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((value) => normalizeOrigin(value.trim()))
  .filter(Boolean);

const allowedOrigins = [
  ...new Set([
    ...configuredOrigins,
    "http://localhost:3000",
    "http://localhost:5173",
    "https://shophubfinal.netlify.app",
    "https://shophub3.netlify.app",
  ]),
];

const isLocalDevelopmentOrigin = (origin) => {
  if (!origin) return true;

  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, "*");
        return;
      }

      const normalizedOrigin = normalizeOrigin(origin);
      const isAllowed =
        allowedOrigins.includes(normalizedOrigin) ||
        isLocalDevelopmentOrigin(origin);

      if (isAllowed) {
        callback(null, normalizedOrigin);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  }),
);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ShopHub API is running",
    environment: process.env.NODE_ENV || "development",
  });
});

// Routes
app.use(routes);
if (process.env.NODE_ENV === "production") {
  app.use(express.static("Frontend/dist"));
}
// Error Handling
app.use(notFound);
app.use(errorHandler);

export default app;
