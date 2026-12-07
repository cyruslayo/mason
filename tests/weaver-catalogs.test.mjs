import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createA2UIV091Producer,
  createBasicCatalogV091Registration,
  createWeaverRuntime,
  createWeaverTraceRecorder,
  parseWeaverTrace,
  replayWeaverTrace,
} from '@cylayo/weaver-core';
import {
  MASON_CATALOGS,
  MASON_CORE_CATALOG_ID,
  MASON_CORE_EXAMPLE,
  MASON_DASHBOARD_CATALOG_ID,
  MASON_DASHBOARD_EXAMPLE,
  MASON_EDITORIAL_CATALOG_ID,
  MASON_EDITORIAL_EXAMPLE,
  MASON_MOBILE_CATALOG_ID,
  MASON_MOBILE_EXAMPLE,
  MASON_PACK_NAMES,
  MASON_PROMPT_EXAMPLES,
  MASON_THEME_SCHEMA,
  getMasonPrompt,
  masonCoreCatalog,
  masonDashboardCatalog,
  masonEditorialCatalog,
  masonMobileCatalog,
} from 'mason-design-system/weaver/catalogs';

test('runs in pure Node without DOM globals', () => {
  assert.equal(typeof HTMLElement, 'undefined');
  assert.equal(typeof document, 'undefined');
  assert.equal(typeof customElements, 'undefined');
});

test('exports all four Mason catalogs, theme schema, and golden examples', () => {
  assert.deepEqual(MASON_PACK_NAMES, ['core', 'dashboard', 'editorial', 'mobile']);
  assert.equal(MASON_CATALOGS.length, 4);
  assert.equal(MASON_PROMPT_EXAMPLES.length, 4);
  assert.equal(masonCoreCatalog.catalogId, MASON_CORE_CATALOG_ID);
  assert.equal(masonDashboardCatalog.catalogId, MASON_DASHBOARD_CATALOG_ID);
  assert.equal(masonEditorialCatalog.catalogId, MASON_EDITORIAL_CATALOG_ID);
  assert.equal(masonMobileCatalog.catalogId, MASON_MOBILE_CATALOG_ID);
  assert.equal(MASON_THEME_SCHEMA.type, 'object');
});

test('registers Basic + all four Mason catalogs cleanly in WeaverRuntime', () => {
  const created = createWeaverRuntime({
    catalogs: [createBasicCatalogV091Registration(), ...MASON_CATALOGS],
  });
  assert.equal(created.ok, true);
});

test('getMasonPrompt generates prompts < 24,000 chars and golden examples validate', () => {
  const examples = {
    core: MASON_CORE_EXAMPLE,
    dashboard: MASON_DASHBOARD_EXAMPLE,
    editorial: MASON_EDITORIAL_EXAMPLE,
    mobile: MASON_MOBILE_EXAMPLE,
  };

  for (const pack of MASON_PACK_NAMES) {
    const prompt = getMasonPrompt(pack, { mode: 'create' });
    assert.equal(prompt.ok, true, `getMasonPrompt(${pack}) failed`);
    assert.ok(
      prompt.value.text.length > 1000 && prompt.value.text.length < 24_000,
      `Prompt length for ${pack} out of budget: ${prompt.value.text.length}`,
    );

    const scratch = createWeaverRuntime({
      catalogs: [createBasicCatalogV091Registration(), ...MASON_CATALOGS],
    });
    assert.equal(scratch.ok, true);
    for (const msg of examples[pack].messages) {
      const processed = scratch.value.process(msg);
      assert.equal(processed.ok, true, `Golden example message failed for ${pack}`);
    }
    const surfaceId = examples[pack].messages[0].createSurface.surfaceId;
    const resolved = scratch.value.resolveSurface(surfaceId);
    assert.equal(resolved.ok, true, `Golden surface ${surfaceId} failed to resolve`);
    assert.equal(resolved.value.issues.tree.length, 0);
    assert.equal(resolved.value.issues.instances.length, 0);
    assert.equal(resolved.value.issues.properties.length, 0);
  }
});

test('enforces cross-catalog isolation (dashboard rejects Hero, Basic rejects StatCard)', () => {
  const producer = createA2UIV091Producer();
  const basic = createBasicCatalogV091Registration();
  const created = createWeaverRuntime({
    catalogs: [basic, ...MASON_CATALOGS],
  });
  assert.equal(created.ok, true);
  const runtime = created.value;

  // Dashboard surface rejecting Editorial's Hero
  assert.equal(
    runtime.process(
      producer.createSurface({
        surfaceId: 'dash-iso',
        catalogId: MASON_DASHBOARD_CATALOG_ID,
      }),
    ).ok,
    true,
  );
  const heroOnDash = runtime.process(
    producer.updateComponents({
      surfaceId: 'dash-iso',
      components: [{ id: 'root', component: 'Hero', headline: 'Not allowed' }],
    }),
  );
  assert.equal(heroOnDash.ok, false);

  // Basic surface rejecting Dashboard's StatCard
  assert.equal(
    runtime.process(
      producer.createSurface({
        surfaceId: 'basic-iso',
        catalogId: basic.catalogId,
      }),
    ).ok,
    true,
  );
  const statOnBasic = runtime.process(
    producer.updateComponents({
      surfaceId: 'basic-iso',
      components: [{ id: 'root', component: 'StatCard', label: 'MRR', value: 100 }],
    }),
  );
  assert.equal(statOnBasic.ok, false);

  // Mobile surface rejecting Editorial's Hero
  assert.equal(
    runtime.process(
      producer.createSurface({
        surfaceId: 'mobile-iso',
        catalogId: MASON_MOBILE_CATALOG_ID,
      }),
    ).ok,
    true,
  );
  const heroOnMobile = runtime.process(
    producer.updateComponents({
      surfaceId: 'mobile-iso',
      components: [{ id: 'root', component: 'Hero', headline: 'Not allowed' }],
    }),
  );
  assert.equal(heroOnMobile.ok, false);
});

test('records and replays stream + input write + action dispatch with 0 divergences', () => {
  const producer = createA2UIV091Producer();
  const recorder = createWeaverTraceRecorder();
  const catalogs = [createBasicCatalogV091Registration(), ...MASON_CATALOGS];

  const created = createWeaverRuntime({ catalogs, observer: recorder.observer });
  assert.equal(created.ok, true);
  const runtime = created.value;

  const messages = [
    producer.createSurface({
      surfaceId: 'trace-core',
      catalogId: MASON_CORE_CATALOG_ID,
      sendDataModel: true,
    }),
    producer.updateDataModel({
      surfaceId: 'trace-core',
      path: '/form/email',
      value: '',
    }),
    producer.updateComponents({
      surfaceId: 'trace-core',
      components: [
        { id: 'root', component: 'Column', children: ['email-field', 'submit'] },
        {
          id: 'email-field',
          component: 'TextField',
          label: 'Email',
          value: { path: '/form/email' },
        },
        {
          id: 'submit',
          component: 'Button',
          child: 'submit-label',
          action: {
            event: { name: 'save', context: { email: { path: '/form/email' } } },
          },
        },
        { id: 'submit-label', component: 'Text', text: 'Save' },
      ],
    }),
  ];

  for (const msg of messages) {
    assert.equal(runtime.process(msg).ok, true);
  }
  assert.equal(runtime.resolveSurface('trace-core').ok, true);

  const inputRes = runtime.writeInput({
    surfaceId: 'trace-core',
    sourceComponentId: 'email-field',
    scopePath: '/',
    property: 'value',
    value: 'ops@mason.dev',
  });
  assert.equal(inputRes.ok, true);

  const actionRes = runtime.dispatchAction({
    surfaceId: 'trace-core',
    sourceComponentId: 'submit',
    scopePath: '/',
    actionProperty: 'action',
  });
  assert.equal(actionRes.ok, true);

  const parsed = parseWeaverTrace(JSON.parse(JSON.stringify(recorder.getTrace())));
  assert.equal(parsed.ok, true);

  const replayRt = createWeaverRuntime({ catalogs });
  assert.equal(replayRt.ok, true);

  const replayed = replayWeaverTrace(parsed.value, { runtime: replayRt.value });
  assert.equal(replayed.steps.length, 5);
  assert.equal(
    replayed.steps.filter((step) => step.diverged).length,
    0,
    'Expected 0 replay divergences',
  );
});
