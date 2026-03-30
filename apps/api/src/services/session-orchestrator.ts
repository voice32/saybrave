import type { Message, SessionFeedback } from "@saybrave/shared";
import { MAX_MESSAGES_PER_SESSION } from "@saybrave/shared";
import { getCounterpartResponse, type CounterpartContext } from "./agents/counterpart.js";
import { evaluateConversation, type EvaluationResult } from "./agents/evaluator.js";
import { generateFeedback } from "./agents/feedback.js";

export interface SessionState {
  id: string;
  counterpartContext: CounterpartContext;
  userGoals: string[];
  messages: Message[];
  latestEvaluation?: EvaluationResult;
  feedback?: SessionFeedback;
  isComplete: boolean;
}

export async function handleUserMessage(
  state: SessionState,
  userMessage: string
): Promise<{
  counterpartReply: string;
  evaluation?: EvaluationResult;
  frustrationIntervention?: string;
}> {
  const now = new Date().toISOString();
  state.messages.push({ role: "user", content: userMessage, timestamp: now });

  // Get counterpart response
  const counterpartReply = await getCounterpartResponse(
    state.counterpartContext,
    state.messages
  );
  state.messages.push({
    role: "counterpart",
    content: counterpartReply,
    timestamp: new Date().toISOString(),
  });

  // Run evaluation async every 3 messages or when nearing limit
  const messageCount = state.messages.filter((m) => m.role === "user").length;
  let evaluation: EvaluationResult | undefined;
  let frustrationIntervention: string | undefined;

  if (messageCount % 3 === 0 || messageCount >= MAX_MESSAGES_PER_SESSION - 2) {
    evaluation = await evaluateConversation(state.messages, state.userGoals);
    state.latestEvaluation = evaluation;

    if (evaluation.frustrationLevel === "high") {
      frustrationIntervention =
        "It seems like this might be feeling overwhelming. That's completely okay — " +
        "these conversations are hard! Would you like to take a break, try a different " +
        "approach, or end the session and review your feedback so far?";
    } else if (evaluation.frustrationLevel === "moderate") {
      frustrationIntervention =
        "Tough moment! Remember, it's okay to pause and think about what you want to say. " +
        "What's the main thing you want the other person to understand?";
    }
  }

  // Auto-complete if at message limit
  if (state.messages.filter((m) => m.role === "user").length >= MAX_MESSAGES_PER_SESSION) {
    state.isComplete = true;
  }

  return { counterpartReply, evaluation, frustrationIntervention };
}

export async function completeSession(
  state: SessionState
): Promise<SessionFeedback> {
  // Run final evaluation if we don't have one
  const evaluation =
    state.latestEvaluation ??
    (await evaluateConversation(state.messages, state.userGoals));

  const feedback = await generateFeedback(
    state.messages,
    evaluation,
    state.userGoals
  );

  state.feedback = feedback;
  state.isComplete = true;

  return feedback;
}
