# Mason Agent Studio

Live agentic reference application connecting **`mason/weaver` (`v1.1.0`)** and **`@cylayo/weaver-web` (`0.3.1`) HTTP/SSE transport** to a zero-dependency Node (`>= 20`) streaming backend.

## Architecture

- **Shared Scenarios (`examples/agent-studio/shared/`):**
  - `mock-scenarios.mjs`: Browser-safe, deterministic A2UI v0.9.1 envelope generators and action-reply handlers shared identically between Node (`server/mock-agent.mjs`) and the in-browser SSE transport (`src/browser-mock-fetch.ts`).
- **Backend (`examples/agent-studio/server/`):**
  - `server.mjs`: Pure-Node `http.createServer` exposing `GET /api/health`, `POST /api/chat` (`text/event-stream`), and `POST /api/action` (`text/event-stream`).
  - `mock-agent.mjs`: Thin Node wrapper over `../shared/mock-scenarios.mjs` honoring `MOCK_DELAY_MS`.
  - `llm-provider.mjs`: Pluggable live LLM streaming adapter supporting OpenAI (and OpenAI-compatible endpoints via `LLM_BASE_URL`), Google Gemini, and Anthropic Claude. Uses `getMasonPrompt()` from `mason-design-system/weaver/catalogs` (`mode: "create"` on first turn, `"edit"` on follow-ups), strips Markdown code fences via `JsonlDecoder`, validates every envelope against a server-side `WeaverRuntime` built with `MASON_CATALOGS`, and performs a 1-shot self-repair retry using `describeWeaverError()` on validation failure.
- **Frontend (`examples/agent-studio/src/`):**
  - Supports all 4 A2UI v0.9.1 packs (`Dashboard`, `Core`, `Editorial`, and `Mobile`), with a `Full` | `Mobile 390×844` device-frame toggle on the live stage toolbar that auto-activates the `390×844` phone bezel for the `Mobile` pack.
  - Dogfoods `<fx-navbar>`, `<fx-split-pane>`, `<fx-chat-thread>`, `<fx-button-group>`, `<fx-tabs>`, `<fx-chip>`, `<fx-copy-button>`, `<fx-shader-surface>`, `<fx-command-palette>`, `<fx-empty-state>`, and `<fx-toast-stack>` with zero HTML sinks.
  - Connects `createMasonWebRuntime()` + `createA2UITransportSession()` + `createBrowserA2UIHttpSseTransport()` + `createWeaverTraceRecorder()` + `replayWeaverTrace()`.

## Browser-Only Mock Mode (Static / GitHub Pages)

Agent Studio builds statically via `npm run studio:build` into `dist-studio/` and deploys at `/mason/studio/` inside `dist-pages/`:

- When `VITE_STUDIO_STATIC=true` (production `vite build`) or `?mode=browser` is present, Studio boots directly into `createBrowserMockFetch()` with **zero** `/api/health` network requests.
- In local `npm run studio:dev`, Studio probes `/api/health` first and automatically falls back to `Browser Mock` if `server.mjs` is not running.
- Pass `?delay=30` (ms, default `90`) to tune mock SSE pacing.

## Running in Zero-Key Local Server Mode

> Note: `server/` imports `mason-design-system/weaver/catalogs` directly. Run `npm run build` once before `npm run studio:server` if `dist/` is not built yet.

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
