import express from "express";
import scenarioRoutes from "./routes/scenarios.js";
import sessionRoutes from "./routes/sessions.js";

const app = express();
const port = process.env.PORT ?? 3000;

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "saybrave-api" });
});

app.use("/api/scenarios", scenarioRoutes);
app.use("/api/sessions", sessionRoutes);

app.listen(port, () => {
  console.log(`SayBrave API listening on port ${port}`);
});

export default app;
