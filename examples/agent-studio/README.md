# Mason Agent Studio

Live agentic reference application connecting **`mason/weaver` (`v1.1.0`)** and **`@cylayo/weaver-web` (`0.3.1`) HTTP/SSE transport** to a zero-dependency Node (`>= 20`) streaming backend.

## Architecture

- **Backend (`examples/agent-studio/server/`):**
  - `server.mjs`: Pure-Node `http.createServer` exposing `GET /api/health`, `POST /api/chat` (`text/event-stream`), and `POST /api/action` (`text/event-stream`).
  - `mock-agent.mjs`: Deterministic, zero-key A2UI v0.9.1 SSE streamer for all three Mason packs (`dashboard`, `core`, `editorial`) plus interactive action round-trips (`approve_item`, `approve`, `request_changes`, `subscribe_newsletter`, `select_tier`, `start_trial`).
  - `llm-provider.mjs`: Pluggable live LLM streaming adapter supporting OpenAI (and OpenAI-compatible endpoints via `LLM_BASE_URL`), Google Gemini, and Anthropic Claude. Uses `generateA2UIV091Prompt()` (`mode: "create"` on first turn, `"edit"` on follow-ups), strips Markdown code fences via `JsonlDecoder`, validates every envelope against a server-side `WeaverRuntime`, and performs a 1-shot self-repair retry using `describeWeaverError()` on validation failure.
  - `catalogs.mjs`: Pure-Node mirror of Mason's three A2UI catalogs, theme schema, and golden examples.
- **Frontend (`examples/agent-studio/src/`):**
  - Dogfoods `<fx-navbar>`, `<fx-split-pane>`, `<fx-chat-thread>`, `<fx-button-group>`, `<fx-tabs>`, `<fx-chip>`, `<fx-copy-button>`, `<fx-shader-surface>`, `<fx-command-palette>`, `<fx-empty-state>`, and `<fx-toast-stack>` with zero HTML sinks.
  - Connects `createMasonWebRuntime()` + `createA2UITransportSession()` + `createBrowserA2UIHttpSseTransport()` + `createWeaverTraceRecorder()` + `replayWeaverTrace()`.

## Running in Zero-Key Mock Mode

Start the backend (port `6120`) and Vite dev server (port `6121`, proxying `/api/*` to `6120`) in two terminals:

```bash
npm run studio:server
npm run studio:dev
```

Then open `http://localhost:6121`.

## Running in Live LLM Mode

1. Copy `examples/agent-studio/.env.example` to `examples/agent-studio/.env`.
2. Set `OPENAI_API_KEY`, `GEMINI_API_KEY`, or `ANTHROPIC_API_KEY` (and optional model/base URL overrides; `AGENT_MODE` auto-switches to `live`).
3. Start `npm run studio:server` and `npm run studio:dev`.
