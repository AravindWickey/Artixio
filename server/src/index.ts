import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { errorHandler } from "./middleware/errorHandler";
import authoritiesRouter from "./routes/authorities";
import directivesRouter from "./routes/directives";
import actionItemsRouter from "./routes/actionItems";
import auditLogRouter from "./routes/auditLog";
import statsRouter from "./routes/stats";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/authorities", authoritiesRouter);
app.use("/api/directives", directivesRouter);
app.use("/api/action-items", actionItemsRouter);
app.use("/api/audit-log", auditLogRouter);
app.use("/api/stats", statsRouter);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\nArtixio Regulatory Triage API`);
  console.log(`  http://localhost:${PORT}\n`);
});

export default app;
