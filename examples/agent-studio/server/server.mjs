/**
 * Pure-Node HTTP/SSE Agent Backend for Mason Agent Studio.
 *
 * Routes:
 *   GET  /api/health  -> { ok, mode, provider, model, packs }
 *   POST /api/chat    -> text/event-stream of A2UI v0.9.1 envelopes
 *   POST /api/action  -> text/event-stream of follow-up A2UI envelopes
 */

import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { PACK_NAMES } from '../shared/mock-scenarios.mjs';
import { loadLocalEnv, resolveAgentConfig, streamLiveLlm } from './llm-provider.mjs';
import { handleMockAction, streamMockChat } from './mock-agent.mjs';

loadLocalEnv();

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Last-Event-ID',
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...CORS_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 2_097_152) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON request body'));
      }
    });
    req.on('error', reject);
  });
}

function openSse(res) {
  res.writeHead(200, {
    ...CORS_HEADERS,
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  let seq = 0;
  let closed = false;

  const emit = (envelope) => {
    if (closed || res.writableEnded) return;
    seq += 1;
    res.write(`id: ${seq}\nevent: a2ui\ndata: ${JSON.stringify(envelope)}\n\n`);
  };

  const emitComment = (text) => {
    if (closed || res.writableEnded) return;
    res.write(`: ${text}\n\n`);
  };

  const close = () => {
    if (closed) return;
    closed = true;
    if (!res.writableEnded) res.end();
  };

  return { emit, emitComment, close };
}

export function createStudioServer(options = {}) {
  const config = options.config ?? resolveAgentConfig();
  const activeControllers = new Set();

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');

    if (req.method === 'OPTIONS') {
      res.writeHead(204, CORS_HEADERS);
      res.end();
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/health') {
      sendJson(res, 200, {
        ok: true,
        mode: config.mode,
        provider: config.provider,
        model: config.model,
        packs: PACK_NAMES,
      });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/chat') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad request' });
        return;
      }

      const controller = new AbortController();
      activeControllers.add(controller);
      req.on('close', () => {
        controller.abort();
        activeControllers.delete(controller);
      });

      const sse = openSse(res);
      const pack = PACK_NAMES.includes(body.pack) ? body.pack : 'dashboard';
      const prompt = typeof body.prompt === 'string' ? body.prompt : '';
      const mode = body.mode === 'edit' ? 'edit' : 'create';
      const surfaceId = typeof body.surfaceId === 'string' ? body.surfaceId : undefined;
      const theme = body.theme && typeof body.theme === 'object' ? body.theme : undefined;

      try {
        if (config.mode === 'live') {
          await streamLiveLlm({
            prompt,
            pack,
            mode,
            config,
            emit: sse.emit,
            signal: controller.signal,
          });
        } else {
          await streamMockChat({
            prompt,
            pack,
            surfaceId,
            theme,
            emit: sse.emit,
            signal: controller.signal,
          });
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          sse.emitComment(`error: ${err instanceof Error ? err.message : String(err)}`);
        }
      } finally {
        activeControllers.delete(controller);
        sse.close();
      }
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/action') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad request' });
        return;
      }

      const controller = new AbortController();
      activeControllers.add(controller);
      req.on('close', () => {
        controller.abort();
        activeControllers.delete(controller);
      });

      const sse = openSse(res);
      const action = body?.message?.action;
      const clientDataModel = body?.metadata?.a2uiClientDataModel;
      const surfaceId = action?.surfaceId ?? body?.surfaceId;
      const dataModel =
        (surfaceId && clientDataModel?.surfaces?.[surfaceId]) ||
        body?.surfaceDataModel ||
        {};
      const pack = PACK_NAMES.includes(body?.pack) ? body.pack : 'dashboard';

      try {
        if (config.mode === 'live' && action) {
          await streamLiveLlm({
            prompt: '',
            pack,
            mode: 'edit',
            actionContext: {
              name: action.name,
              surfaceId,
              context: action.context ?? {},
              dataModel,
            },
            config,
            emit: sse.emit,
            signal: controller.signal,
          });
        } else if (action) {
          await handleMockAction({
            action,
            dataModel,
            surfaceId,
            emit: sse.emit,
            signal: controller.signal,
          });
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          sse.emitComment(`error: ${err instanceof Error ? err.message : String(err)}`);
        }
      } finally {
        activeControllers.delete(controller);
        sse.close();
      }
      return;
    }

    sendJson(res, 404, { ok: false, error: 'Not found' });
  });

  const shutdown = () => {
    for (const controller of activeControllers) controller.abort();
    activeControllers.clear();
    server.close();
  };

  return { server, config, shutdown };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const port = Number(process.env.AGENT_PORT || 6120);
  const host = process.env.AGENT_HOST || '127.0.0.1';
  const { server, config, shutdown } = createStudioServer();

  server.listen(port, host, () => {
    console.log(
      `[mason-agent-studio] listening on http://${host}:${port} (mode=${config.mode}, provider=${config.provider}, model=${config.model})`,
    );
  });

  const onSignal = () => {
    shutdown();
    process.exit(0);
  };
  process.on('SIGINT', onSignal);
  process.on('SIGTERM', onSignal);
}
