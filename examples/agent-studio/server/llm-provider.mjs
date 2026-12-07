/**
 * Pluggable live LLM streaming adapter for Mason Agent Studio.
 *
 * Supports OpenAI (and OpenAI-compatible endpoints via LLM_BASE_URL),
 * Google Gemini, and Anthropic Claude using Node's built-in `fetch` and `fs`.
 * Validates every streamed JSONL envelope against a server-side WeaverRuntime
 * and performs a 1-shot self-repair retry using `describeWeaverError()` if any
 * envelope fails schema or runtime validation.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createBasicCatalogV091Registration,
  createWeaverRuntime,
  describeWeaverError,
  JsonlDecoder,
} from '@cylayo/weaver-core';
import { getMasonPrompt, MASON_CATALOGS } from 'mason-design-system/weaver/catalogs';

function buildServerPrompt(pack = 'dashboard', options = {}) {
  const mode = options.mode === 'edit' ? 'edit' : 'create';
  const result = getMasonPrompt(pack, {
    mode,
    ...(options.actions ? { actions: options.actions } : {}),
  });
  if (!result.ok) {
    throw new Error(`Failed to generate A2UI prompt (${result.error.code})`);
  }
  return result.value.text;
}

function createServerValidationRuntime() {
  const basic = createBasicCatalogV091Registration();
  const created = createWeaverRuntime({
    catalogs: [basic, ...MASON_CATALOGS],
    safety: { maxResolvedInstances: 4000 },
  });
  if (!created.ok) {
    throw new Error(`Server validation runtime failed to start (${created.error.code})`);
  }
  return created.value;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ENV_PATH = path.resolve(__dirname, '../.env');

/**
 * Loads key=value pairs from `examples/agent-studio/.env` if present,
 * without overwriting already-set environment variables.
 */
export function loadLocalEnv(envPath = DEFAULT_ENV_PATH) {
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of raw.split(/\r?\n/u)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

/**
 * Resolves agent mode (`mock` | `live`), provider, model, and credentials.
 */
export function resolveAgentConfig(env = process.env) {
  const explicitMode = env.AGENT_MODE?.trim().toLowerCase();
  const openaiKey = env.OPENAI_API_KEY?.trim() || '';
  const geminiKey = env.GEMINI_API_KEY?.trim() || '';
  const anthropicKey = env.ANTHROPIC_API_KEY?.trim() || '';

  let provider = null;
  let model = null;
  let apiKey = '';
  let baseUrl = '';

  if (openaiKey) {
    provider = 'openai';
    model = env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
    apiKey = openaiKey;
    baseUrl = (env.LLM_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/+$/u, '');
  } else if (geminiKey) {
    provider = 'gemini';
    model = env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
    apiKey = geminiKey;
  } else if (anthropicKey) {
    provider = 'anthropic';
    model = env.ANTHROPIC_MODEL?.trim() || 'claude-sonnet-4-20250514';
    apiKey = anthropicKey;
  }

  const mode =
    explicitMode === 'mock'
      ? 'mock'
      : explicitMode === 'live'
        ? provider
          ? 'live'
          : 'mock'
        : provider
          ? 'live'
          : 'mock';

  return {
    mode,
    provider: mode === 'live' ? provider : 'mock',
    model: mode === 'live' ? model : 'deterministic-mock',
    apiKey,
    baseUrl,
  };
}

/**
 * Line-buffered JSONL extractor that strips Markdown code fences (e.g. ```json)
 * and decodes each line using Weaver's `JsonlDecoder`.
 */
export function createFenceStrippingJsonlExtractor() {
  const decoder = new JsonlDecoder();
  let lineBuffer = '';

  function processLine(line) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('```')) return [];
    return decoder.push(`${trimmed}\n`);
  }

  return {
    push(textChunk) {
      lineBuffer += textChunk;
      const events = [];
      while (true) {
        const nl = lineBuffer.indexOf('\n');
        if (nl === -1) break;
        const line = lineBuffer.slice(0, nl);
        lineBuffer = lineBuffer.slice(nl + 1);
        events.push(...processLine(line));
      }
      return events;
    },
    finish() {
      const events = [];
      if (lineBuffer.trim()) {
        events.push(...processLine(lineBuffer));
      }
      lineBuffer = '';
      events.push(...decoder.finish());
      return events;
    },
  };
}

async function* iterateSseEvents(response) {
  if (!response.body) return;
  const reader = response.body.getReader();
  const textDecoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += textDecoder.decode(value, { stream: true }).replace(/\r\n/gu, '\n');

    let boundary;
    while ((boundary = buffer.indexOf('\n\n')) !== -1) {
      const rawBlock = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      let eventType = 'message';
      const dataLines = [];
      for (const line of rawBlock.split('\n')) {
        if (line.startsWith('event:')) eventType = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart());
      }
      if (dataLines.length > 0) {
        yield { event: eventType, data: dataLines.join('\n') };
      }
    }
  }
}

async function* streamProviderText({ config, systemPrompt, userPrompt, signal, fetchImpl }) {
  if (config.provider === 'openai') {
    const url = `${config.baseUrl}/chat/completions`;
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        stream: true,
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal,
    });
    if (!res.ok) {
      throw new Error(`OpenAI stream failed with HTTP ${res.status}`);
    }
    for await (const evt of iterateSseEvents(res)) {
      if (evt.data === '[DONE]') break;
      let parsed;
      try {
        parsed = JSON.parse(evt.data);
      } catch {
        continue;
      }
      const delta = parsed?.choices?.[0]?.delta?.content;
      if (typeof delta === 'string' && delta.length > 0) yield delta;
    }
    return;
  }

  if (config.provider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(config.apiKey)}`;
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.2 },
      }),
      signal,
    });
    if (!res.ok) {
      throw new Error(`Gemini stream failed with HTTP ${res.status}`);
    }
    for await (const evt of iterateSseEvents(res)) {
      let parsed;
      try {
        parsed = JSON.parse(evt.data);
      } catch {
        continue;
      }
      const parts = parsed?.candidates?.[0]?.content?.parts;
      if (Array.isArray(parts)) {
        for (const part of parts) {
          if (typeof part?.text === 'string' && part.text.length > 0) {
            yield part.text;
          }
        }
      }
    }
    return;
  }

  if (config.provider === 'anthropic') {
    const res = await fetchImpl('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: 4096,
        stream: true,
        temperature: 0.2,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
      signal,
    });
    if (!res.ok) {
      throw new Error(`Anthropic stream failed with HTTP ${res.status}`);
    }
    for await (const evt of iterateSseEvents(res)) {
      let parsed;
      try {
        parsed = JSON.parse(evt.data);
      } catch {
        continue;
      }
      if (parsed?.type === 'content_block_delta' && typeof parsed?.delta?.text === 'string') {
        yield parsed.delta.text;
      }
    }
    return;
  }

  throw new Error(`Unsupported LLM provider: ${String(config.provider)}`);
}

/**
 * Streams a live LLM response, validating every A2UI envelope against a
 * server-side WeaverRuntime. If any envelope fails validation, performs a
 * 1-shot self-repair retry passing `describeWeaverError()` back to the LLM.
 */
export async function streamLiveLlm({
  prompt,
  pack = 'dashboard',
  mode = 'create',
  actions,
  actionContext,
  config,
  emit,
  signal,
  fetchImpl = globalThis.fetch,
}) {
  const systemPrompt = buildServerPrompt(pack, { mode, actions });
  const userPrompt = actionContext
    ? `User triggered action "${actionContext.name}" on surface "${actionContext.surfaceId}".\nContext: ${JSON.stringify(actionContext.context ?? {})}\nCurrent dataModel: ${JSON.stringify(actionContext.dataModel ?? {})}\nEmit incremental A2UI v0.9.1 JSONL updates (no markdown fences).`
    : `${prompt}\n\nRespond ONLY with raw A2UI v0.9.1 JSONL envelopes (one JSON object per line, no markdown fences).`;

  const runtime = createServerValidationRuntime();

  async function runAttempt(attemptPrompt) {
    const extractor = createFenceStrippingJsonlExtractor();
    const failures = [];

    const handleEvents = (events) => {
      for (const evt of events) {
        if (!evt.ok) {
          const desc = describeWeaverError(evt.error, { frame: evt.frame });
          failures.push({
            summary: desc.summary,
            hint: desc.hint,
            raw: evt.raw ?? '',
          });
          continue;
        }
        const processed = runtime.process(evt.value);
        if (!processed.ok) {
          const desc = describeWeaverError(processed.error, { frame: evt.frame });
          failures.push({
            summary: desc.summary,
            hint: desc.hint,
            envelope: evt.value,
          });
          continue;
        }
        emit(evt.value);
      }
    };

    for await (const chunk of streamProviderText({
      config,
      systemPrompt,
      userPrompt: attemptPrompt,
      signal,
      fetchImpl,
    })) {
      handleEvents(extractor.push(chunk));
    }
    handleEvents(extractor.finish());

    return failures;
  }

  const firstFailures = await runAttempt(userPrompt);
  if (firstFailures.length === 0) {
    return { ok: true, repaired: false, failures: [] };
  }

  // 1-shot self-repair retry passing describeWeaverError() back to the LLM
  const repairPrompt = [
    userPrompt,
    '',
    'Your previous output had A2UI validation errors. Fix ONLY the invalid envelopes and emit valid A2UI v0.9.1 JSONL lines:',
    ...firstFailures.map((f, idx) =>
      `${idx + 1}. Error: ${f.summary}${f.hint ? ` | Hint: ${f.hint}` : ''}${f.envelope ? ` | Invalid envelope: ${JSON.stringify(f.envelope)}` : ''}`,
    ),
  ].join('\n');

  const secondFailures = await runAttempt(repairPrompt);
  return {
    ok: secondFailures.length === 0,
    repaired: true,
    firstFailures,
    failures: secondFailures,
  };
}
