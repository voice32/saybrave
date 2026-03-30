import { chat } from "../llm.js";
import type { Message } from "@saybrave/shared";

export interface EvaluationResult {
  assertivenessScore: number;
  clarityScore: number;
  emotionalRegulationScore: number;
  goalProgress: Record<string, boolean>;
  frustrationLevel: "none" | "mild" | "moderate" | "high";
  notes: string;
}

const SYSTEM_PROMPT = `You are an expert communication evaluator specializing in assertiveness training for neurodivergent individuals.

Analyze the conversation and return a JSON object with:
- assertivenessScore (0-10): How effectively the user advocates for their needs
- clarityScore (0-10): How clear and direct the user's communication is
- emotionalRegulationScore (0-10): How well the user manages their emotions
- goalProgress: Object mapping each user goal to true/false for whether progress was made
- frustrationLevel: "none" | "mild" | "moderate" | "high" — detect if the USER (not the character) seems frustrated with the app/exercise itself
- notes: Brief observation (1-2 sentences)

FRUSTRATION DETECTION:
Watch for signs the user is frustrated WITH THE EXERCISE (not in-character frustration):
- Repeated short/dismissive responses
- Breaking character ("this is stupid", "I don't know what to say")
- Giving up language ("fine whatever", "just forget it")

Return ONLY valid JSON, no markdown.`;

export async function evaluateConversation(
  messages: Message[],
  userGoals: string[]
): Promise<EvaluationResult> {
  const transcript = messages
    .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
    .join("\n");

  const result = await chat({
    model: "claude-sonnet-4-6",
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `USER GOALS:\n${userGoals.map((g, i) => `${i + 1}. ${g}`).join("\n")}\n\nCONVERSATION:\n${transcript}`,
      },
    ],
    maxTokens: 512,
  });

  return JSON.parse(result) as EvaluationResult;
}
