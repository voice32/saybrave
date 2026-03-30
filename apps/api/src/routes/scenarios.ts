import { Router } from "express";
import { db } from "../db/index.js";
import { scenarios } from "../db/schema.js";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (_req, res) => {
  const all = await db.select().from(scenarios);
  res.json(all);
});

router.get("/:id", async (req, res) => {
  const [scenario] = await db
    .select()
    .from(scenarios)
    .where(eq(scenarios.id, req.params.id));
  if (!scenario) return res.status(404).json({ error: "Scenario not found" });
  res.json(scenario);
});

export default router;
