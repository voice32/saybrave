import { z } from "zod";

export const ScenarioCategory = z.enum([
  "workplace",
  "healthcare",
  "social",
  "family",
  "financial",
  "customer_service",
  "authority",
]);
export type ScenarioCategory = z.infer<typeof ScenarioCategory>;

export const UserTier = z.enum(["free", "premium"]);
export type UserTier = z.infer<typeof UserTier>;

export interface Scenario {
  id: string;
  title: string;
  description: string;
  category: ScenarioCategory;
  difficulty: number;
  isPremium: boolean;
}

export interface Message {
  role: "user" | "counterpart";
  content: string;
  timestamp: string;
}

export interface SessionFeedback {
  overallScore: number;
  strengths: string[];
  improvements: string[];
  detailedNotes: string;
}

export interface Session {
  id: string;
  scenarioId: string;
  messages: Message[];
  feedback?: SessionFeedback;
  score?: number;
  completedAt?: string;
}
