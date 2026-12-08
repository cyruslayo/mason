import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createA2UIV091Producer,
  createBasicCatalogV091Registration,
  createWeaverRuntime,
} from '@cylayo/weaver-core';
import {
  MASON_CATALOGS,
  MASON_DASHBOARD_CATALOG_ID,
  MASON_MOBILE_CATALOG_ID,
} from 'mason-design-system/weaver/catalogs';
import {
  createFenceStrippingJsonlExtractor,
  streamLiveLlm,
} from '../examples/agent-studio/server/llm-provider.mjs';
import { handleMockAction, streamMockChat } from '../examples/agent-studio/shared/mock-scenarios.mjs';

function makeSseResponse(chunks) {
  const encoder = new TextEncoder();
  let index = 0;
  return new Response(
    new ReadableStream({
      pull(controller) {
        if (index < chunks.length) {
          controller.enqueue(encoder.encode(chunks[index++]));
        } else {
          controller.close();
        }
      },
    }),
    { status: 200, headers: { 'Content-Type': 'text/event-stream' } },
  );
}

function validDashboardLines(surfaceId = 'llm-dash') {
  const producer = createA2UIV091Producer();
  return [
    producer.createSurface({
      surfaceId,
      catalogId: MASON_DASHBOARD_CATALOG_ID,
      sendDataModel: true,
    }),
    producer.updateDataModel({ surfaceId, path: '/kpi/revenue', value: 125000 }),
    producer.updateComponents({
      surfaceId,
      components: [
        { id: 'root', component: 'Column', children: ['kpi'] },
        { id: 'kpi', component: 'StatCard', label: 'Revenue', value: { path: '/kpi/revenue' }, prefix: '$' },
      ],
    }),
  ].map((env) => JSON.stringify(env));
}

test('fence-stripping JSONL extractor handles split chunks and code fences', () => {
  const extractor = createFenceStrippingJsonlExtractor();
  const [l1, l2, l3] = validDashboardLines();
  const events = [
    ...extractor.push('```jsonl\n'),
    ...extractor.push(l1.slice(0, 20)),
    ...extractor.push(`${l1.slice(20)}\n${l2}\n`),
    ...extractor.push(`${l3}\n\`\`\``),
    ...extractor.finish(),
  ];
  assert.equal(events.length, 3);
  assert.ok(events.every((e) => e.ok));
});

test('OpenAI fenced/chunked SSE stream validates and emits all envelopes', async () => {
  const lines = validDashboardLines('openai-dash');
  const fencedPayload = `\`\`\`json\n${lines[0]}\n${lines[1]}\n${lines[2]}\n\`\`\`\n`;
  const mid = Math.floor(fencedPayload.length / 2);

  const sseChunks = [
    `data: ${JSON.stringify({ choices: [{ delta: { content: fencedPayload.slice(0, mid) } }] })}\n\n`,
    `data: ${JSON.stringify({ choices: [{ delta: { content: fencedPayload.slice(mid) } }] })}\n\n`,
    'data: [DONE]\n\n',
  ];

  const emitted = [];
  const res = await streamLiveLlm({
    prompt: 'Build revenue dashboard',
    pack: 'dashboard',
    config: { provider: 'openai', model: 'gpt-4o-mini', apiKey: 'test-key', baseUrl: 'https://api.openai.com/v1' },
    emit: (env) => emitted.push(env),
    fetchImpl: async () => makeSseResponse(sseChunks),
  });

  assert.equal(res.ok, true);
  assert.equal(res.repaired, false);
  assert.equal(emitted.length, 3);
});

test('Anthropic content_block_delta SSE stream validates and emits all envelopes', async () => {
  const lines = validDashboardLines('anthropic-dash');
  const sseChunks = lines.map(
    (line) =>
      `event: content_block_delta\ndata: ${JSON.stringify({ type: 'content_block_delta', delta: { text: `${line}\n` } })}\n\n`,
  );

  const emitted = [];
  const res = await streamLiveLlm({
    prompt: 'Build revenue dashboard',
    pack: 'dashboard',
    config: { provider: 'anthropic', model: 'claude-sonnet-4-20250514', apiKey: 'test-key', baseUrl: '' },
    emit: (env) => emitted.push(env),
    fetchImpl: async () => makeSseResponse(sseChunks),
  });

  assert.equal(res.ok, true);
  assert.equal(res.repaired, false);
  assert.equal(emitted.length, 3);
});

test('Gemini 1-shot self-repair catches NonExistentWidget and repairs via describeWeaverError()', async () => {
  const producer = createA2UIV091Producer();
  const badEnvelope = producer.updateComponents({
    surfaceId: 'gemini-dash',
    components: [{ id: 'root', component: 'NonExistentWidget' }],
  });
  const goodLines = validDashboardLines('gemini-dash');

  let calls = 0;
  let secondRequestBody = '';

  const fetchImpl = async (_url, init) => {
    calls += 1;
    if (calls === 1) {
      const text = `${goodLines[0]}\n${JSON.stringify(badEnvelope)}\n`;
      return makeSseResponse([
        `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] })}\n\n`,
      ]);
    }
    secondRequestBody = String(init.body);
    const text = `${goodLines[1]}\n${goodLines[2]}\n`;
    return makeSseResponse([
      `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] })}\n\n`,
    ]);
  };

  const emitted = [];
  const res = await streamLiveLlm({
    prompt: 'Build ops dashboard',
    pack: 'dashboard',
    config: { provider: 'gemini', model: 'gemini-2.5-flash', apiKey: 'test-key', baseUrl: '' },
    emit: (env) => emitted.push(env),
    fetchImpl,
  });

  assert.equal(calls, 2);
  assert.equal(res.ok, true);
  assert.equal(res.repaired, true);
  assert.equal(res.firstFailures.length, 1);
  assert.equal(res.failures.length, 0);
  assert.ok(secondRequestBody.includes('NonExistentWidget'));
  assert.equal(emitted.length, 3);
});

test('mock-scenarios streams all 4 packs and handles action round-trips cleanly', async () => {
  const catalogs = [createBasicCatalogV091Registration(), ...MASON_CATALOGS];

  for (const pack of ['dashboard', 'core', 'editorial', 'mobile']) {
    const rt = createWeaverRuntime({ catalogs });
    assert.equal(rt.ok, true);

    const emitted = [];
    const { surfaceId, catalogId } = await streamMockChat({
      prompt: `Test ${pack}`,
      pack,
      delayMs: 0,
      emit: (env) => emitted.push(env),
    });

    if (pack === 'mobile') {
      assert.equal(catalogId, MASON_MOBILE_CATALOG_ID);
    }
    assert.ok(emitted.length > 0);
    for (const env of emitted) {
      assert.equal(rt.value.process(env).ok, true, `Mock envelope failed for ${pack}`);
    }
    const resolved = rt.value.resolveSurface(surfaceId);
    assert.equal(resolved.ok, true, `Mock surface ${surfaceId} failed to resolve`);
  }

  for (const actionName of ['approve_item', 'approve', 'request_changes', 'subscribe_newsletter']) {
    const replies = [];
    await handleMockAction({
      action: { name: actionName, surfaceId: 'studio-dashboard', context: { itemId: 'act-scale', note: 'LGTM' } },
      delayMs: 0,
      emit: (env) => replies.push(env),
    });
    assert.ok(replies.length >= 2, `Expected action replies for ${actionName}`);
  }
});

test('mobile mock-scenario streams progressive states and handles interactive mobile actions', async () => {
  const catalogs = [createBasicCatalogV091Registration(), ...MASON_CATALOGS];
  const rt = createWeaverRuntime({ catalogs });
  assert.equal(rt.ok, true);

  const emitted = [];
  const { surfaceId, catalogId } = await streamMockChat({
    prompt: 'On-Call Companion',
    pack: 'mobile',
    delayMs: 0,
    emit: (env) => emitted.push(env),
  });

  assert.equal(surfaceId, 'studio-mobile');
  assert.equal(catalogId, MASON_MOBILE_CATALOG_ID);
  assert.ok(emitted.length >= 10, 'Expected progressive mobile SSE frames');

  for (const env of emitted) {
    assert.equal(rt.value.process(env).ok, true);
  }

  const stateSequence = emitted
    .filter((env) => 'updateComponents' in env)
    .map((env) => env.updateComponents.components.find((c) => c.id === 'root')?.agentState);
  assert.deepEqual(stateSequence, ['streaming', 'updated']);

  for (const actionName of [
    'mobile_switch_tab',
    'mobile_select_alert',
    'mobile_ack_top',
    'mobile_open_sheet',
    'mobile_sheet_action',
    'mobile_escalate',
  ]) {
    const replies = [];
    const currentDataModel = rt.value.getSurface(surfaceId)?.dataModel ?? {};
    await handleMockAction({
      action: { name: actionName, surfaceId, context: { currentTab: 'inbox' } },
      dataModel: currentDataModel,
      surfaceId,
      delayMs: 0,
      emit: (env) => replies.push(env),
    });
    assert.ok(replies.length >= 2, `Expected delta replies for ${actionName}`);
    for (const env of replies) {
      assert.equal(rt.value.process(env).ok, true, `Action delta failed for ${actionName}`);
    }
    const resolved = rt.value.resolveSurface(surfaceId);
    assert.equal(resolved.ok, true, `Surface failed to resolve after ${actionName}`);
  }
});
