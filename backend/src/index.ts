import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { connectDB } from "./db/connect";
import { env } from "./config/env";

import authRoutes from "./routes/auth.routes";
import otpRoutes from "./routes/otp.routes";
import complaintRoutes from "./routes/complaint.routes";
import { errorHandler } from "./middleware/error";

const app = express();

// ---------------------------
// MIDDLEWARE
// ---------------------------
app.use(express.json());
app.use(cookieParser());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// Rate limit (very important)
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 50,
});
app.use(limiter);

// ---------------------------
// ROUTES
// ---------------------------
app.use("/api/auth", authRoutes);
app.use("/api/otp", otpRoutes);
app.use("/api/complaints", complaintRoutes);

// ---------------------------
// ERROR HANDLER
// ---------------------------
app.use(errorHandler);

// ---------------------------
// START SERVER
// ---------------------------
async function start() {
  await connectDB();

  app.listen(env.port, () => {
    console.log(`🚀 Server running on port ${env.port}`);
  });
}

start();
