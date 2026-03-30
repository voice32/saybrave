import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export interface LLMRequest {
  model: "claude-haiku-4-5-20251001" | "claude-sonnet-4-6";
  system: string;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  maxTokens?: number;
}

export async function chat(req: LLMRequest): Promise<string> {
  const response = await client.messages.create({
    model: req.model,
    max_tokens: req.maxTokens ?? 1024,
    system: req.system,
    messages: req.messages,
  });

  const block = response.content[0];
  if (block.type !== "text") throw new Error("Unexpected response type");
  return block.text;
}
