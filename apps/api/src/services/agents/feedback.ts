import { chat } from "../llm.js";
import type { Message, SessionFeedback } from "@saybrave/shared";
import type { EvaluationResult } from "./evaluator.js";

const SYSTEM_PROMPT = `You are a supportive communication coach specializing in helping neurodivergent individuals build confidence in difficult conversations.

Generate structured feedback based on the conversation and evaluation data. Be encouraging but honest. Use concrete examples from the conversation.

Return a JSON object with:
- overallScore (0-100): Weighted score from evaluation metrics
- strengths (string[]): 2-4 specific things the user did well, with examples
- improvements (string[]): 2-3 specific, actionable suggestions for next time
- detailedNotes (string): A warm, encouraging paragraph summarizing performance and next steps

IMPORTANT:
- Frame improvements as growth opportunities, not failures
- Acknowledge effort and progress
- Use neurodivergent-affirming language
- Be specific — reference actual phrases from the conversation
- Keep the tone warm and coaching-oriented

Return ONLY valid JSON, no markdown.`;

export async function generateFeedback(
  messages: Message[],
  evaluation: EvaluationResult,
  userGoals: string[]
): Promise<SessionFeedback> {
  const transcript = messages
    .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
    .join("\n");

  const result = await chat({
    model: "claude-sonnet-4-6",
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `USER GOALS:\n${userGoals.map((g, i) => `${i + 1}. ${g}`).join("\n")}\n\nEVALUATION:\n${JSON.stringify(evaluation, null, 2)}\n\nCONVERSATION:\n${transcript}`,
      },
    ],
    maxTokens: 1024,
  });

  return JSON.parse(result) as SessionFeedback;
}
