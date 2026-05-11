import express, { Request, Response, NextFunction } from "express";
import authRoutes from "./routes/authRoutes";
// import statsRoutes from "./routes/statsRoutes";

export const app = express();

app.use((req: Request, res: Response, next: NextFunction) => {
  res.header("Access-Control-Allow-Origin", "http://localhost:5173");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization, x-auth-token");

  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }

  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "Server is alive" });
});

app.use("/api/auth", authRoutes);
// app.use("/api/stats", statsRoutes);