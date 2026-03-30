# SayBrave Architecture

## Overview

SayBrave is a conversation practice app for neurodivergent people. It uses a three-agent LLM architecture to simulate realistic conversations, evaluate user performance, and generate actionable feedback.

## Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Mobile | React Native (Expo) | Cross-platform iOS/Android from single codebase |
| API | Node.js + Express + TypeScript | Fast iteration, shared language with frontend |
| Database | PostgreSQL (Drizzle ORM) | Relational data (users, scenarios, sessions), strong typing with Drizzle |
| Cache/Sessions | Redis | Session state, rate limiting, real-time features |
| LLM | Anthropic Claude API | Three-agent architecture (Counterpart, Evaluator, Feedback Generator) |
| Deployment | Fly.io | Simple container deployment, global edge, managed Postgres |
| CI/CD | GitHub Actions | Typecheck, lint, test on every PR |

## Monorepo Structure

```
saybrave/
├── apps/
│   ├── api/          # Express API server
│   │   ├── src/
│   │   │   ├── routes/       # API endpoints
│   │   │   ├── services/     # Business logic, LLM orchestration
│   │   │   ├── middleware/   # Auth, rate limiting
│   │   │   └── db/           # Drizzle schema + migrations
│   │   └── Dockerfile
│   └── mobile/       # Expo React Native app
│       └── src/
│           ├── screens/      # App screens
│           ├── components/   # Reusable UI
│           ├── services/     # API client
│           └── hooks/        # Custom hooks
├── packages/
│   └── shared/       # Shared types, constants, validation
└── docker-compose.yml  # Local dev (Postgres + Redis)
```

## Three-Agent Conversation Architecture

1. **Counterpart Agent** — Plays the other person in the conversation (e.g., difficult boss, doctor). Uses scenario-specific persona and system prompts.
2. **Evaluator Agent** — Monitors the conversation in real-time, scoring assertiveness, clarity, and emotional regulation.
3. **Feedback Generator** — After session completion, produces structured feedback with strengths, areas for improvement, and specific suggestions.

## Key Decisions

- **pnpm workspaces** over npm/yarn for faster installs and strict dependency isolation
- **Drizzle ORM** over Prisma for lighter weight, better TypeScript inference, and SQL-like API
- **Expo Router** for file-based routing in the mobile app
- **Fly.io** over Vercel/Railway for container-native deployment with managed Postgres addon
- **Freemium model**: free tier gets 5 scenarios and 3 sessions/day; premium unlocks all content
