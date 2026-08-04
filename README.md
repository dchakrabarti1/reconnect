# Reconnect

A personal relationship-tracking app that solves a specific gap: existing "remind me to reach out" tools (Monica, Dex, Clay) tell you *who's overdue* but leave you staring at a blank message box. Reconnect closes that gap — it surfaces who you're overdue to contact and drafts the actual message, personalized to your relationship with that person and how you actually talk to them.

## Why this exists

Most relationship-reminder apps solve half the problem. The harder part isn't remembering to reach out — it's knowing what to say after months of silence without it feeling forced or guilt-laden. Reconnect was built around that specific, validated gap rather than as a generic CRM clone.

## Features

- **Overdue-aware home view** — contacts sorted by how overdue they are *relative to their own check-in cadence* (a friend you see monthly vs. a relative you check in with yearly aren't judged on the same clock).
- **Relationship-aware drafting** — messages are drafted with tone calibrated to the relationship type (family, friend, colleague, mentor, acquaintance), not a one-size-fits-all template.
- **Optional personal voice matching** — users can paste real examples of how they actually text a specific contact, and drafts match that voice via few-shot prompting instead of the generic tone guide. No integration with Messages, SMS, or iMessage — this is entirely opt-in, using text the user pastes in themselves.
- **Interaction logging** — a lightweight history per contact, with drafting and logging wired together so sending a message and recording it aren't two disconnected steps.
- **MCP server** — exposes the app's data and actions as tools an LLM client (Claude Desktop, Claude Code) can call directly: list who's overdue, pull a contact's details, draft a message, or log an interaction — all from a normal conversation, without opening the UI.
- **Dockerized** — multi-stage build, persistent SQLite volume, ready to run identically anywhere.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Prisma + SQLite · Anthropic API (Claude) · Docker · MCP SDK

## Two directions of LLM integration

This project deliberately demonstrates both directions of integrating an LLM into a real application:

| | Direction | What it does |
|---|---|---|
| **In-app Claude API calls** | App → Claude | The app calls Claude to draft reconnect messages, using structured context (relationship type, notes, days since contact, optional style samples) |
| **MCP server** | Claude → App | An external Claude client calls into the app's real data and actions — reading contacts, drafting messages, logging interactions — as tools in a live conversation |

Both paths share the same underlying logic (`lib/draftMessage.ts`, `lib/logInteraction.ts`) rather than duplicating it, so behavior stays consistent regardless of which direction triggered it.

## Getting started

```bash
git clone https://github.com/dchakrabarti1/reconnect.git
cd reconnect
npm install
cp .env.example .env   # add your ANTHROPIC_API_KEY
npx prisma migrate dev --name init
npm run dev
```

App runs at `http://localhost:3000`.

### Running with Docker

```bash
docker compose up --build
```

Data persists across restarts via a mounted volume — contacts and interaction history aren't lost when the container stops.

### MCP server

The MCP server runs alongside the app and is restricted to localhost — it has write access to your data (via the interaction-logging tool), so it's intentionally not exposed over the network. Point a local MCP-compatible client (e.g. Claude Desktop) at it to query and act on your contacts directly from a conversation.

## Non-goals

No auth, no multi-user support, no automatic message sending (drafts are copy/paste — you decide where and when to send), no notifications, no calendar sync, no integration with Messages/SMS/iMessage or any other external message history.

## What this project demonstrates

- Identifying a specific, validated gap in an existing product category rather than building a generic clone
- Full-stack application design (schema, API design, UI) with deliberate tradeoffs (e.g. denormalizing `lastContactDate` for query simplicity, explicit cascade-delete behavior)
- LLM integration in both directions — as an in-app feature and as an external tool surface via MCP
- Containerization with multi-stage Docker builds and persistent data handling
- Shared, non-duplicated business logic across multiple integration surfaces
