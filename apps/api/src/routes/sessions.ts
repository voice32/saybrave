import { Router } from "express";
import { db } from "../db/index.js";
import { scenarios, sessions } from "../db/schema.js";
import { eq } from "drizzle-orm";
import {
  handleUserMessage,
  completeSession,
  type SessionState,
} from "../services/session-orchestrator.js";
import type { CounterpartPersona } from "../services/agents/counterpart.js";

const router = Router();

// In-memory session store (replace with Redis in production)
const activeSessions = new Map<string, SessionState>();

router.post("/", async (req, res) => {
  const { userId, scenarioId } = req.body;

  const [scenario] = await db
    .select()
    .from(scenarios)
    .where(eq(scenarios.id, scenarioId));
  if (!scenario) return res.status(404).json({ error: "Scenario not found" });

  const persona = scenario.counterpartPersona as CounterpartPersona;

  // Create DB record
  const [session] = await db
    .insert(sessions)
    .values({ userId, scenarioId, messages: [] })
    .returning();

  const state: SessionState = {
    id: session.id,
    counterpartContext: {
      scenario: {
        title: scenario.title,
        description: scenario.description,
        category: scenario.category,
      },
      persona,
      userGoals: [],
    },
    userGoals: [],
    messages: [],
    isComplete: false,
  };

  activeSessions.set(session.id, state);
  res.status(201).json({ sessionId: session.id });
});

router.post("/:id/message", async (req, res) => {
  const state = activeSessions.get(req.params.id);
  if (!state) return res.status(404).json({ error: "Session not found or expired" });
  if (state.isComplete) return res.status(400).json({ error: "Session is complete" });

  const { content } = req.body;
  const result = await handleUserMessage(state, content);

  // Persist messages to DB
  await db
    .update(sessions)
    .set({ messages: state.messages })
    .where(eq(sessions.id, req.params.id));

  res.json(result);
});

router.post("/:id/complete", async (req, res) => {
  const state = activeSessions.get(req.params.id);
  if (!state) return res.status(404).json({ error: "Session not found or expired" });

  const feedback = await completeSession(state);

  // Persist feedback and score
  await db
    .update(sessions)
    .set({
      messages: state.messages,
      feedback,
      score: feedback.overallScore,
      completedAt: new Date(),
    })
    .where(eq(sessions.id, req.params.id));

  activeSessions.delete(req.params.id);
  res.json(feedback);
});

export default router;
