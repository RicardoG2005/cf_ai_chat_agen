# AI prompts used (optional assignment submission)

I built **cf_ai_chat_agent** for the optional Cloudflare internship assignment. I handled project setup, the overall design (Llama 3.3 on Workers AI, Durable Objects, chat UI), the React chat interface and styling, and the README structure. I used AI assistance for the following parts.

---

## Where I used AI assistance

### 1. Wiring Workers AI (Llama 3.3) into the Chat agent

I had already chosen Llama 3.3 on Workers AI and had the assignment requirements. I asked for help integrating it into the agent instead of OpenAI.

**Prompt (summary):** Use Llama 3.3 on Workers AI in this project. Find the correct model name and how to configure the AI binding in Wrangler, and use it from the Chat agent instead of OpenAI.

**Result:** Model `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, `ai` binding in wrangler, and `createWorkersAI({ binding: this.env.AI })` with `streamText` in `server.ts`.

---

### 2. Implementing tools and scheduling

I wanted weather (with confirmation), local time, and schedule/list/cancel tasks. I implemented the UI for tool confirmation and asked for help with the tool definitions and Agents SDK scheduling usage.

**Prompt (summary):** Implement tools for this chat agent: weather with human confirmation, local time, and schedule/cancel/list scheduled tasks using the Agents SDK scheduling APIs.

**Result:** Tool definitions in `tools.ts`, weather in `executions` for confirmation flow, and schedule tool using `getCurrentAgent()`, `schedule()`, `getSchedules()`, and `cancelSchedule()` with the schedule schema from `agents/schedule`.

---

### 3. Tool-call processing and message cleanup

I needed the backend to process confirmed tool calls and clean up incomplete tool calls before sending messages to the model.

**Prompt (summary):** (Asked in context of the existing codebase.) How to process tool invocations when the user has confirmed, and how to clean up incomplete tool calls from messages before calling the API.

**Result:** Logic in `utils.ts` for `processToolCalls` and `cleanupMessages`, including handling the approval strings from `shared.ts`.

---

## What I did myself

- **Project setup and scope:** Repo name, assignment checklist, choice of stack (Workers AI, Durable Objects, Vite/React).
- **Chat UI:** Structure of `app.tsx`, message list, input, theme toggle, and wiring `useAgent` / `useAgentChat` (I refined the layout and styling).
- **README:** Assignment components table, project structure, prerequisites, and running/deploy instructions; I wrote the structure and wording, with minor AI help for clarity.
- **System prompt:** I wrote the short system prompt in `server.ts` for the assistant (helpful, tools for weather/time/scheduling).
- **This file:** I drafted PROMPTS.md and decided which prompts to include so it reflects the split between my work and AI assistance.

---

*All work is original; no code was copied from other submissions. AI was used only for the integration and implementation details described above.*
