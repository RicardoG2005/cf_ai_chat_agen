# cf_ai_chat_agent

**Optional Cloudflare internship assignment:** AI-powered application on Cloudflare using Workers AI (Llama 3.3), Durable Objects, chat UI, and memory/state.

> **Submission note:** Your GitHub repository name must be prefixed with `cf_ai_` (e.g. `cf_ai_chat_agent`) to be considered.

---

## Assignment components

| Requirement | Implementation |
|------------|----------------|
| **LLM** | [Workers AI](https://developers.cloudflare.com/workers-ai/) with **Llama 3.3** (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) via `workers-ai-provider` and Vercel AI SDK |
| **Workflow / coordination** | [Agents SDK](https://developers.cloudflare.com/agents/) and **Durable Objects** — `Chat` agent extends `AIChatAgent`, handles streaming, tools, and scheduling |
| **User input** | **Chat** — React frontend (Vite) with real-time streaming via WebSockets/Agent connection; user types messages and can confirm/deny tools |
| **Memory or state** | **Durable Object state** — chat history and agent state are persisted per session; scheduling state lives on the agent |

---

## Project structure

```
├── src/
│   ├── server.ts    # Worker + Chat Durable Object (Llama 3.3, tools, scheduling)
│   ├── app.tsx      # Chat UI (messages, input, tool confirmation)
│   ├── main.tsx     # React entry
│   ├── tools.ts     # Tool definitions (weather, time, schedule, etc.)
│   ├── utils.ts     # Tool call processing, message cleanup
│   ├── shared.ts    # Shared constants (e.g. approval strings)
│   └── styles.css   # Global + Tailwind
├── public/         # Static assets
├── wrangler.jsonc  # Worker + AI binding + Durable Objects
├── package.json
├── README.md
└── PROMPTS.md      # AI prompts used (for submission)
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Cloudflare account](https://dash.cloudflare.com/sign-up)
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/install-and-update/) (installed via `npm install` in this repo)

---

## Running locally

1. **Clone and install** (use a repo name prefixed with `cf_ai_`):

   ```bash
   git clone https://github.com/your-username/cf_ai_chat_agent.git
   cd cf_ai_chat_agent
   npm install
   ```

2. **Optional env (only if you add external APIs later):**

   ```bash
   cp .dev.vars.example .dev.vars
   # Edit .dev.vars if you add secrets (e.g. OPENAI_API_KEY).
   ```

   Workers AI with Llama 3.3 uses the `AI` binding in `wrangler.jsonc`; no API key is required for local dev when using the remote Workers AI binding.

3. **Start dev server:**

   ```bash
   npm start
   ```

   Or:

   ```bash
   npm run dev
   ```

4. **Open the app:**  
   In the browser, go to the URL shown (e.g. `http://localhost:5173` or the Cloudflare dev URL). You can:
   - Send chat messages and get streaming replies from Llama 3.3.
   - Use tools: ask for weather (city), local time (location), or schedule a task (the agent will use the schedule tool).
   - Confirm or deny the weather tool when the agent asks for it.

---

## Deploying

1. **Log in to Cloudflare (if needed):**

   ```bash
   npx wrangler login
   ```

2. **Deploy:**

   ```bash
   npm run deploy
   ```

3. **Use the deployed URL** from the deploy output for the chat UI and API.

---

## Trying out components

- **Chat + LLM:** Open the app, type a message, and see streaming responses from Llama 3.3.
- **Tools:** Ask e.g. “What’s the weather in Paris?” (confirm when prompted), “What time is it in London?”, or “Remind me in 30 seconds to take a break.”
- **Scheduling:** Use “schedule a task” in natural language; the agent uses the schedule tool (delayed, cron, or one-time).
- **State / memory:** Chat history and scheduled tasks are stored in the Chat Durable Object for the session.

---

## Documentation

- [Cloudflare Agents](https://developers.cloudflare.com/agents/)
- [Workers AI – Models](https://developers.cloudflare.com/workers-ai/models/)
- [Durable Objects](https://developers.cloudflare.com/durable-objects/)
- [Agents SDK (GitHub)](https://github.com/cloudflare/agents)

---

## AI-assisted work

AI-assisted coding was used for this project. Prompts and instructions given to the AI are documented in **PROMPTS.md** for the submission.

---

## License

MIT
