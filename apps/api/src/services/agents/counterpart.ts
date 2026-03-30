import { chat } from "../llm.js";
import type { Message } from "@saybrave/shared";

export interface CounterpartPersona {
  name: string;
  role: string;
  personality: string;
  emotionalTendencies: string;
  communicationStyle: string;
}

export interface CounterpartContext {
  scenario: {
    title: string;
    description: string;
    category: string;
  };
  persona: CounterpartPersona;
  userGoals: string[];
}

function buildSystemPrompt(ctx: CounterpartContext): string {
  return `You are roleplaying as ${ctx.persona.name}, ${ctx.persona.role}.

SCENARIO: ${ctx.scenario.title}
${ctx.scenario.description}

YOUR CHARACTER:
- Personality: ${ctx.persona.personality}
- Emotional tendencies: ${ctx.persona.emotionalTendencies}
- Communication style: ${ctx.persona.communicationStyle}

RULES:
- Stay in character at all times. Never break the fourth wall.
- React realistically to the user's tone and assertiveness level.
- If the user is vague or passive, do not make it easy for them — this is practice.
- If the user becomes more assertive and clear, respond more cooperatively.
- Keep responses concise (1-3 sentences typically).
- Escalate difficulty naturally if the user is doing well.
- Show genuine emotional reactions that match your character.`;
}

export async function getCounterpartResponse(
  ctx: CounterpartContext,
  conversationHistory: Message[]
): Promise<string> {
  const messages = conversationHistory.map((m) => ({
    role: (m.role === "user" ? "user" : "assistant") as "user" | "assistant",
    content: m.content,
  }));

  return chat({
    model: "claude-haiku-4-5-20251001",
    system: buildSystemPrompt(ctx),
    messages,
    maxTokens: 256,
  });
}
