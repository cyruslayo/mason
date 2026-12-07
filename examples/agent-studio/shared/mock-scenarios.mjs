/**
 * Deterministic, browser-safe mock A2UI v0.9.1 scenario generators for
 * Mason Agent Studio.
 *
 * Shared by both the Node HTTP/SSE backend (`server/mock-agent.mjs`) and the
 * in-browser SSE transport (`src/browser-mock-fetch.ts`) so both modes produce
 * identical envelopes, streams, and interactive action round-trips.
 */

import { createA2UIV091Producer } from '@cylayo/weaver-core';

export const MASON_CORE_CATALOG_ID = 'https://mason.dev/a2ui/v0.9/core';
export const MASON_DASHBOARD_CATALOG_ID = 'https://mason.dev/a2ui/v0.9/dashboard';
export const MASON_EDITORIAL_CATALOG_ID = 'https://mason.dev/a2ui/v0.9/editorial';
export const PACK_NAMES = ['dashboard', 'core', 'editorial'];

const producer = createA2UIV091Producer();

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function sanitizeTheme(theme) {
  if (!theme || typeof theme !== 'object') return { mode: 'dark' };
  const out = {};
  if (theme.mode === 'dark' || theme.mode === 'light') out.mode = theme.mode;
  if (typeof theme.primaryColor === 'string' && HEX_COLOR.test(theme.primaryColor)) {
    out.primaryColor = theme.primaryColor;
  }
  if (theme.radius === 'sm' || theme.radius === 'md' || theme.radius === 'lg') {
    out.radius = theme.radius;
  }
  return Object.keys(out).length > 0 ? out : { mode: 'dark' };
}

function resolveDelay(explicitMs, fallbackMs = 120) {
  if (typeof explicitMs === 'number' && Number.isFinite(explicitMs) && explicitMs >= 0) {
    return explicitMs;
  }
  return Number.isFinite(fallbackMs) && fallbackMs >= 0 ? fallbackMs : 120;
}

function wait(ms, signal) {
  if (ms <= 0) return Promise.resolve();
  if (signal?.aborted) return Promise.reject(new DOMException('Aborted', 'AbortError'));
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

const DEFAULT_ACTIONS = [
  {
    id: 'act-scale',
    title: 'Approve EU-West Read Replica Scale-Up',
    owner: 'Infra Ops · +18% headroom',
    status: 'Pending Review',
    ctaLabel: 'Approve',
  },
  {
    id: 'act-renewal',
    title: 'Authorize Enterprise Renewal Discount (12%)',
    owner: 'RevOps · $148k ARR',
    status: 'Pending Review',
    ctaLabel: 'Approve',
  },
];

const DEFAULT_FEED = [
  {
    id: 'feed-1',
    actor: 'Mason Agent',
    action: 'synthesized Q4 telemetry',
    target: 'revenue-stream',
    timestamp: 'Just now',
    badge: 'Live',
    badgeVariant: 'accent',
  },
  {
    id: 'feed-2',
    actor: 'Billing Sync',
    action: 'reconciled 142 invoices',
    target: 'stripe-eu',
    timestamp: '4m ago',
    badge: 'Verified',
    badgeVariant: 'success',
  },
];

function dashboardComponents(promptTitle, state) {
  return [
    {
      id: 'root',
      component: 'Column',
      children: ['dash-header', 'kpi-row', 'chart-card', 'accounts-table', 'action-heading', 'action-list', 'activity-feed'],
    },
    {
      id: 'dash-header',
      component: 'Row',
      justify: 'spaceBetween',
      align: 'center',
      children: ['dash-title', 'dash-badge'],
    },
    { id: 'dash-title', component: 'Text', text: promptTitle, variant: 'h2' },
    {
      id: 'dash-badge',
      component: 'Badge',
      text: state === 'updated' ? 'Updated' : state === 'streaming' ? 'Streaming' : 'Thinking',
      variant: state === 'updated' ? 'success' : 'accent',
      dot: true,
    },
    { id: 'kpi-row', component: 'Row', children: ['kpi-revenue', 'kpi-mrr', 'kpi-users'] },
    {
      id: 'kpi-revenue',
      component: 'StatCard',
      label: 'Q4 Revenue',
      value: { path: '/kpi/revenue' },
      prefix: '$',
      delta: '+18.4%',
      trend: 'up',
      sparkline: '140,162,178,195,224,268',
      agentState: state,
    },
    {
      id: 'kpi-mrr',
      component: 'StatCard',
      label: 'Net MRR',
      value: { path: '/kpi/mrr' },
      prefix: '$',
      delta: '+9.2%',
      trend: 'up',
      sparkline: '82,88,91,96,104,112',
      agentState: state,
    },
    {
      id: 'kpi-users',
      component: 'StatCard',
      label: 'Active Workspaces',
      value: { path: '/kpi/activeUsers' },
      delta: '+312',
      trend: 'up',
      sparkline: '18,22,24,29,34,41',
      agentState: state,
    },
    { id: 'chart-card', component: 'Card', child: 'rev-chart', agentState: state },
    {
      id: 'rev-chart',
      component: 'Chart',
      type: 'area',
      title: 'Quarterly Revenue & Pipeline ($k)',
      series: { path: '/series' },
      height: 220,
      valuePrefix: '$',
      valueSuffix: 'k',
      agentState: state,
    },
    {
      id: 'accounts-table',
      component: 'DataTable',
      columns: [
        { key: 'account', label: 'Account', sortable: true },
        { key: 'region', label: 'Region' },
        { key: 'arr', label: 'ARR', numeric: true, align: 'right' },
        { key: 'health', label: 'Health' },
      ],
      rows: { path: '/rows' },
      density: 'comfortable',
      emptyTitle: 'Streaming account telemetry...',
      agentState: state,
    },
    { id: 'action-heading', component: 'Text', text: 'Recommended Actions', variant: 'h4' },
    {
      id: 'action-list',
      component: 'List',
      children: { componentId: 'action-card', path: '/actions' },
    },
    {
      id: 'action-card',
      component: 'Card',
      child: 'action-row',
      interactive: true,
    },
    {
      id: 'action-row',
      component: 'Row',
      justify: 'spaceBetween',
      align: 'center',
      children: ['action-meta', 'action-controls'],
    },
    {
      id: 'action-meta',
      component: 'Column',
      children: ['action-title', 'action-owner'],
    },
    { id: 'action-title', component: 'Text', text: { path: 'title' }, variant: 'h5' },
    { id: 'action-owner', component: 'Text', text: { path: 'owner' }, variant: 'caption' },
    {
      id: 'action-controls',
      component: 'Row',
      align: 'center',
      children: ['action-status', 'action-btn'],
    },
    { id: 'action-status', component: 'Badge', text: { path: 'status' }, variant: 'accent' },
    {
      id: 'action-btn',
      component: 'Button',
      variant: 'primary',
      child: 'action-btn-label',
      action: {
        event: {
          name: 'approve_item',
          context: {
            itemId: { path: 'id' },
            title: { path: 'title' },
          },
        },
      },
    },
    { id: 'action-btn-label', component: 'Text', text: { path: 'ctaLabel' } },
    {
      id: 'activity-feed',
      component: 'ActivityFeed',
      items: { path: '/feed' },
      density: 'compact',
    },
  ];
}

function coreApprovalComponents(agentState) {
  return [
    { id: 'root', component: 'Column', children: ['approval-card'] },
    {
      id: 'approval-card',
      component: 'Card',
      child: 'approval-body',
      agentState,
    },
    {
      id: 'approval-body',
      component: 'Column',
      children: [
        'approval-header',
        'approval-alert',
        'approval-divider',
        'note-field',
        'severity-select',
        'notify-check',
        'rollback-slider',
        'approval-actions',
      ],
    },
    {
      id: 'approval-header',
      component: 'Row',
      justify: 'spaceBetween',
      align: 'center',
      children: ['approval-title', 'approval-status-badge'],
    },
    { id: 'approval-title', component: 'Text', text: 'Production Release v2.4.1 Sign-Off', variant: 'h3' },
    {
      id: 'approval-status-badge',
      component: 'Badge',
      text: { path: '/approval/status' },
      variant: agentState === 'updated' ? 'success' : 'warning',
      dot: true,
    },
    {
      id: 'approval-alert',
      component: 'Alert',
      title: 'Deployment Gate',
      description: { path: '/approval/summary' },
      variant: agentState === 'updated' ? 'success' : 'warning',
    },
    { id: 'approval-divider', component: 'Divider' },
    {
      id: 'note-field',
      component: 'TextField',
      label: 'Approval note',
      placeholder: 'Add rollout sign-off note...',
      value: { path: '/approval/note' },
    },
    {
      id: 'severity-select',
      component: 'Select',
      label: 'Incident severity',
      value: { path: '/approval/severity' },
      options: [
        { label: 'SEV-1 (Critical)', value: 'sev-1' },
        { label: 'SEV-2 (Elevated)', value: 'sev-2' },
        { label: 'SEV-3 (Routine)', value: 'sev-3' },
      ],
    },
    {
      id: 'notify-check',
      component: 'CheckBox',
      label: 'Notify on-call & stakeholders',
      value: { path: '/approval/notifyStakeholders' },
    },
    {
      id: 'rollback-slider',
      component: 'Slider',
      label: 'Auto-rollback window (minutes)',
      value: { path: '/approval/rollbackWindow' },
      min: 5,
      max: 60,
      step: 5,
    },
    {
      id: 'approval-actions',
      component: 'Row',
      justify: 'end',
      children: ['request-changes-btn', 'approve-btn'],
    },
    {
      id: 'request-changes-btn',
      component: 'Button',
      variant: 'secondary',
      child: 'request-changes-label',
      action: {
        event: {
          name: 'request_changes',
          context: {
            note: { path: '/approval/note' },
            severity: { path: '/approval/severity' },
          },
        },
      },
    },
    { id: 'request-changes-label', component: 'Text', text: 'Request Changes' },
    {
      id: 'approve-btn',
      component: 'Button',
      variant: 'primary',
      child: 'approve-label',
      action: {
        event: {
          name: 'approve',
          context: {
            note: { path: '/approval/note' },
            severity: { path: '/approval/severity' },
            notify: { path: '/approval/notifyStakeholders' },
            rollbackWindow: { path: '/approval/rollbackWindow' },
          },
        },
      },
    },
    { id: 'approve-label', component: 'Text', text: 'Approve' },
  ];
}

function editorialComponents(promptTitle) {
  return [
    {
      id: 'root',
      component: 'Column',
      children: ['hero-section', 'metrics-band', 'feature-grid', 'pricing-table', 'newsletter-box'],
    },
    {
      id: 'hero-section',
      component: 'Hero',
      eyebrow: 'Mason v1.1 · A2UI v0.9.1',
      badge: 'Release',
      badgeMessage: 'Zero-dependency Web Components + Weaver SSE',
      headline: promptTitle,
      subheadline: 'Stream typed, schema-validated agent interfaces with OKLCH theming and deterministic replay.',
      primaryLabel: 'Start Building',
      secondaryLabel: 'Inspect Catalog',
      action: { event: { name: 'start_trial', context: { plan: 'pro' } } },
    },
    {
      id: 'metrics-band',
      component: 'MetricsBand',
      eyebrow: 'Benchmarks',
      title: 'Built for live agentic streams',
      variant: 'cards',
      items: { path: '/metrics' },
    },
    {
      id: 'feature-grid',
      component: 'FeatureGrid',
      eyebrow: 'Architecture',
      title: 'Three lean packs, one coherent runtime',
      columns: 3,
      items: { path: '/features' },
    },
    {
      id: 'pricing-table',
      component: 'PricingTable',
      eyebrow: 'Licensing',
      title: 'Predictable deployment tiers',
      currency: '$',
      tiers: { path: '/tiers' },
      action: { event: { name: 'select_tier', context: { plan: 'pro' } } },
    },
    {
      id: 'newsletter-box',
      component: 'NewsletterBox',
      eyebrow: 'Changelog',
      title: { path: '/newsletter/title' },
      description: { path: '/newsletter/description' },
      placeholder: 'you@company.dev',
      buttonLabel: 'Subscribe',
      privacyNote: 'Zero spam. Unsubscribe anytime.',
      action: { event: { name: 'subscribe_newsletter', context: { source: 'editorial-studio' } } },
    },
  ];
}

/**
 * Streams a deterministic mock A2UI v0.9.1 sequence for the requested pack.
 */
export async function streamMockChat({
  prompt = '',
  pack = 'dashboard',
  surfaceId,
  theme,
  emit,
  delayMs,
  signal,
}) {
  const delay = resolveDelay(delayMs);
  const cleanTheme = sanitizeTheme(theme);

  if (pack === 'core') {
    const sid = surfaceId || 'studio-core';
    emit(
      producer.createSurface({
        surfaceId: sid,
        catalogId: MASON_CORE_CATALOG_ID,
        sendDataModel: true,
        theme: cleanTheme,
      }),
    );
    emit(producer.updateDataModel({ surfaceId: sid, path: '/approval/note', value: '' }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/approval/severity', value: 'sev-2' }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/approval/notifyStakeholders', value: true }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/approval/rollbackWindow', value: 15 }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/approval/status', value: 'Awaiting Approval' }));
    emit(
      producer.updateDataModel({
        surfaceId: sid,
        path: '/approval/summary',
        value: prompt.trim()
          ? `Approval requested for: "${prompt.trim()}"`
          : 'Production deploy v2.4.1 requires human sign-off before traffic shift.',
      }),
    );
    await wait(delay, signal);
    emit(
      producer.updateComponents({
        surfaceId: sid,
        components: coreApprovalComponents('needs-approval'),
      }),
    );
    return { surfaceId: sid, catalogId: MASON_CORE_CATALOG_ID };
  }

  if (pack === 'editorial') {
    const sid = surfaceId || 'studio-editorial';
    const headline =
      prompt.trim().length > 0 && prompt.trim().length <= 64
        ? prompt.trim()
        : 'Ship agent-native interfaces at 60fps';

    emit(
      producer.createSurface({
        surfaceId: sid,
        catalogId: MASON_EDITORIAL_CATALOG_ID,
        sendDataModel: true,
        theme: cleanTheme,
      }),
    );
    emit(
      producer.updateDataModel({
        surfaceId: sid,
        path: '/metrics',
        value: [
          { label: 'Components', value: 108, suffix: '+' },
          { label: 'Prompt Budget', value: 14.2, decimals: 1, suffix: 'k chars' },
          { label: 'Replay Divergences', value: 0 },
        ],
      }),
    );
    emit(
      producer.updateDataModel({
        surfaceId: sid,
        path: '/features',
        value: [
          {
            icon: 'sparkles',
            title: 'OKLCH Adaptive Theme',
            description: 'One --fx-accent write retunes rings, surfaces, and shader glows.',
            badge: 'Tokens',
          },
          {
            icon: 'activity',
            title: 'Atomic SSE Streaming',
            description: 'Incremental data model patches hydrate without tearing down DOM focus.',
            badge: 'Transport',
          },
          {
            icon: 'shield',
            title: 'Deterministic Replay',
            description: 'Every envelope and user action is recorded for zero-divergence verification.',
            badge: 'Trace',
          },
        ],
      }),
    );
    emit(
      producer.updateDataModel({
        surfaceId: sid,
        path: '/tiers',
        value: [
          {
            id: 'starter',
            name: 'OSS Core',
            description: 'All 108 web components and Weaver bridge.',
            monthlyPrice: 0,
            annualPrice: 0,
            ctaLabel: 'Use MIT',
            features: ['108 Custom Elements', 'Zero-key Mock Studio', 'Trace Recorder'],
          },
          {
            id: 'pro',
            name: 'Studio Team',
            description: 'Multi-provider LLM streaming & schema validation.',
            monthlyPrice: 49,
            annualPrice: 39,
            badge: 'Popular',
            highlighted: true,
            ctaLabel: 'Deploy Studio',
            features: ['OpenAI / Gemini / Anthropic', '1-Shot Self-Repair', 'Priority Support'],
          },
        ],
      }),
    );
    emit(producer.updateDataModel({ surfaceId: sid, path: '/newsletter/title', value: 'Get Mason release dispatches' }));
    emit(
      producer.updateDataModel({
        surfaceId: sid,
        path: '/newsletter/description',
        value: 'Monthly notes on A2UI v0.9.1 patterns and kinetic web components.',
      }),
    );

    await wait(delay, signal);
    emit(
      producer.updateComponents({
        surfaceId: sid,
        components: editorialComponents(headline),
      }),
    );
    return { surfaceId: sid, catalogId: MASON_EDITORIAL_CATALOG_ID };
  }

  // Default: Dashboard flow
  const sid = surfaceId || 'studio-dashboard';
  const title = prompt.trim() || 'Q4 SaaS Revenue & Operations';

  emit(
    producer.createSurface({
      surfaceId: sid,
      catalogId: MASON_DASHBOARD_CATALOG_ID,
      sendDataModel: true,
      theme: cleanTheme,
    }),
  );
  emit(producer.updateDataModel({ surfaceId: sid, path: '/kpi/revenue', value: 0 }));
  emit(producer.updateDataModel({ surfaceId: sid, path: '/kpi/mrr', value: 0 }));
  emit(producer.updateDataModel({ surfaceId: sid, path: '/kpi/activeUsers', value: 0 }));
  emit(producer.updateDataModel({ surfaceId: sid, path: '/series', value: [{ name: 'Revenue', data: [{ label: 'Q1', value: 0 }] }] }));
  emit(producer.updateDataModel({ surfaceId: sid, path: '/rows', value: [] }));
  emit(producer.updateDataModel({ surfaceId: sid, path: '/actions', value: DEFAULT_ACTIONS }));
  emit(producer.updateDataModel({ surfaceId: sid, path: '/feed', value: DEFAULT_FEED }));

  emit(
    producer.updateComponents({
      surfaceId: sid,
      components: dashboardComponents(title, 'thinking'),
    }),
  );

  await wait(delay, signal);
  emit(
    producer.updateComponents({
      surfaceId: sid,
      components: dashboardComponents(title, 'streaming'),
    }),
  );

  // Wave 1
  await wait(delay, signal);
  emit(producer.updateDataModel({ surfaceId: sid, path: '/kpi/revenue', value: 142000 }));
  emit(producer.updateDataModel({ surfaceId: sid, path: '/kpi/mrr', value: 48500 }));
  emit(producer.updateDataModel({ surfaceId: sid, path: '/kpi/activeUsers', value: 1280 }));
  emit(
    producer.updateDataModel({
      surfaceId: sid,
      path: '/series',
      value: [
        {
          name: 'Revenue',
          data: [
            { label: 'Q1', value: 142 },
            { label: 'Q2', value: 178 },
          ],
        },
      ],
    }),
  );
  emit(
    producer.updateDataModel({
      surfaceId: sid,
      path: '/rows',
      value: [{ id: 'row-1', account: 'Northstar AI', region: 'US-East', arr: '$148,000', health: 'Healthy' }],
    }),
  );

  // Wave 2
  await wait(delay, signal);
  emit(producer.updateDataModel({ surfaceId: sid, path: '/kpi/revenue', value: 268400 }));
  emit(producer.updateDataModel({ surfaceId: sid, path: '/kpi/mrr', value: 94200 }));
  emit(producer.updateDataModel({ surfaceId: sid, path: '/kpi/activeUsers', value: 2490 }));
  emit(
    producer.updateDataModel({
      surfaceId: sid,
      path: '/series',
      value: [
        {
          name: 'Revenue',
          data: [
            { label: 'Q1', value: 142 },
            { label: 'Q2', value: 178 },
            { label: 'Q3', value: 215 },
            { label: 'Q4', value: 268 },
          ],
        },
        {
          name: 'Pipeline',
          data: [
            { label: 'Q1', value: 160 },
            { label: 'Q2', value: 194 },
            { label: 'Q3', value: 240 },
            { label: 'Q4', value: 310 },
          ],
        },
      ],
    }),
  );
  emit(
    producer.updateDataModel({
      surfaceId: sid,
      path: '/rows',
      value: [
        { id: 'row-1', account: 'Northstar AI', region: 'US-East', arr: '$148,000', health: 'Healthy' },
        { id: 'row-2', account: 'Kestrel Cloud', region: 'EU-West', arr: '$112,400', health: 'Healthy' },
        { id: 'row-3', account: 'Vanguard Bio', region: 'US-West', arr: '$86,000', health: 'Expanding' },
        { id: 'row-4', account: 'Helios Freight', region: 'APAC', arr: '$64,500', health: 'Watch' },
      ],
    }),
  );

  // Final settle
  await wait(delay, signal);
  emit(
    producer.updateComponents({
      surfaceId: sid,
      components: dashboardComponents(title, 'updated'),
    }),
  );

  return { surfaceId: sid, catalogId: MASON_DASHBOARD_CATALOG_ID };
}

/**
 * Handles an outbound A2UI action envelope and streams back live updates.
 */
export async function handleMockAction({
  action,
  dataModel = {},
  surfaceId,
  emit,
  delayMs,
  signal,
}) {
  const delay = resolveDelay(delayMs);
  const name = action?.name ?? '';
  const context = action?.context ?? {};
  const sid = action?.surfaceId || surfaceId || 'studio-dashboard';

  await wait(Math.min(delay, 60), signal);

  if (name === 'approve_item') {
    const targetId = context.itemId;
    const currentActions = Array.isArray(dataModel?.actions) ? dataModel.actions : DEFAULT_ACTIONS;
    const nextActions = currentActions.map((item) =>
      item && item.id === targetId
        ? { ...item, status: 'Approved', ctaLabel: 'Approved' }
        : item,
    );
    const currentFeed = Array.isArray(dataModel?.feed) ? dataModel.feed : DEFAULT_FEED;
    const nextFeed = [
      {
        id: `feed-${Date.now()}`,
        actor: 'Operator',
        action: `approved "${context.title ?? targetId ?? 'item'}"`,
        target: sid,
        timestamp: 'Just now',
        badge: 'Approved',
        badgeVariant: 'success',
      },
      ...currentFeed,
    ];

    emit(producer.updateDataModel({ surfaceId: sid, path: '/actions', value: nextActions }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/feed', value: nextFeed }));
    return;
  }

  if (name === 'approve') {
    const note = typeof context.note === 'string' && context.note.trim() ? context.note.trim() : 'Approved by operator';
    const severity = typeof context.severity === 'string' ? context.severity.toUpperCase() : 'SEV-2';
    emit(producer.updateDataModel({ surfaceId: sid, path: '/approval/status', value: 'Approved' }));
    emit(
      producer.updateDataModel({
        surfaceId: sid,
        path: '/approval/summary',
        value: `Approved (${severity}): ${note}`,
      }),
    );
    emit(
      producer.updateComponents({
        surfaceId: sid,
        components: coreApprovalComponents('updated'),
      }),
    );
    return;
  }

  if (name === 'request_changes') {
    const note = typeof context.note === 'string' && context.note.trim() ? context.note.trim() : 'Revisions requested';
    emit(producer.updateDataModel({ surfaceId: sid, path: '/approval/status', value: 'Changes Requested' }));
    emit(
      producer.updateDataModel({
        surfaceId: sid,
        path: '/approval/summary',
        value: `Changes requested: ${note}`,
      }),
    );
    emit(
      producer.updateComponents({
        surfaceId: sid,
        components: coreApprovalComponents('updated'),
      }),
    );
    return;
  }

  if (name === 'subscribe_newsletter' || name === 'select_tier' || name === 'start_trial') {
    const label =
      name === 'subscribe_newsletter'
        ? 'Subscribed — welcome to Mason dispatches!'
        : `Selected "${context.plan ?? 'pro'}" — provisioning workspace...`;
    emit(producer.updateDataModel({ surfaceId: sid, path: '/newsletter/title', value: label }));
    emit(
      producer.updateDataModel({
        surfaceId: sid,
        path: '/newsletter/description',
        value: `Action "${name}" confirmed via A2UI HTTP/SSE round-trip.`,
      }),
    );
  }
}
