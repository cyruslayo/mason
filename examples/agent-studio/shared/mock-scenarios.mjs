/**
 * Deterministic, browser-safe mock A2UI v0.9.1 scenario generators for
 * Mason Agent Studio.
 *
 * Shared by both the Node HTTP/SSE backend (`server/mock-agent.mjs`) and the
 * in-browser SSE transport (`src/browser-mock-fetch.ts`) so both modes produce
 * identical envelopes, streams, and interactive action round-trips.
 */

import { createA2UIV091Producer } from '@cylayo/weaver-core';
import {
  MASON_CORE_CATALOG_ID,
  MASON_DASHBOARD_CATALOG_ID,
  MASON_EDITORIAL_CATALOG_ID,
  MASON_MOBILE_CATALOG_ID,
} from 'mason-design-system/weaver/catalogs';

export {
  MASON_CORE_CATALOG_ID,
  MASON_DASHBOARD_CATALOG_ID,
  MASON_EDITORIAL_CATALOG_ID,
  MASON_MOBILE_CATALOG_ID,
};
export const PACK_NAMES = ['dashboard', 'core', 'editorial', 'mobile'];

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

const DEFAULT_MOBILE_NAV_ITEMS = [
  { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 3 },
  { id: 'services', label: 'Services', icon: 'server', badge: 2 },
  { id: 'runbooks', label: 'Runbooks', icon: 'book-open' },
  { id: 'oncall', label: 'On-Call', icon: 'phone-call' },
];

const MOBILE_TAB_DATA = {
  inbox: {
    sectionTitle: 'Incident Inbox',
    listHeading: 'Active Alerts',
    alerts: [
      { id: 'alert-1', label: 'API Gateway p99 > 480ms', subtitle: 'eu-west-1 · Edge Proxy', icon: 'alert-triangle', badge: 'SEV-1', chevron: true },
      { id: 'alert-2', label: 'Replica Lag 1.8s', subtitle: 'pg-read-04 · Primary Sync', icon: 'database', badge: 'SEV-2', chevron: true },
      { id: 'alert-3', label: 'Canary Rollout v2.4.1', subtitle: '25% traffic · Healthy', icon: 'rocket', badge: 'Live', chevron: true },
    ],
  },
  services: {
    sectionTitle: 'Service Health',
    listHeading: 'Monitored Clusters',
    alerts: [
      { id: 'svc-1', label: 'checkout-api', subtitle: '99.94% · 142ms p95', icon: 'check-circle', badge: 'Healthy', chevron: true },
      { id: 'svc-2', label: 'billing-worker', subtitle: 'Queue depth: 18 jobs', icon: 'activity', badge: 'Warm', chevron: true },
      { id: 'svc-3', label: 'auth-edge', subtitle: '0.01% 5xx · 3 regions', icon: 'shield', badge: 'Healthy', chevron: true },
    ],
  },
  runbooks: {
    sectionTitle: 'Triage Runbooks',
    listHeading: 'Ready Playbooks',
    alerts: [
      { id: 'rb-1', label: 'Drain EU-West Edge Node', subtitle: 'Est. 45s · Zero-drop', icon: 'sliders', badge: 'Ready', chevron: true },
      { id: 'rb-2', label: 'Promote Read Replica', subtitle: 'Failover checklist', icon: 'refresh-cw', badge: 'Verified', chevron: true },
    ],
  },
  oncall: {
    sectionTitle: 'On-Call Rotation',
    listHeading: 'Current Responders',
    alerts: [
      { id: 'oc-1', label: 'Primary: Maya Lin', subtitle: 'Shift ends in 4h 20m', icon: 'user', badge: 'Active', chevron: true },
      { id: 'oc-2', label: 'Secondary: Devon Patel', subtitle: 'Escalation backup', icon: 'users', badge: 'Standby', chevron: true },
    ],
  },
};

const MOBILE_TAB_ORDER = ['inbox', 'services', 'runbooks', 'oncall'];

const DEFAULT_MOBILE_SHEET_ITEMS = [
  { id: 'drain-edge', label: 'Drain EU-West Edge', icon: 'sliders' },
  { id: 'page-secondary', label: 'Page Secondary On-Call', icon: 'phone-call' },
  { id: 'rollback-canary', label: 'Rollback Canary v2.4.1', icon: 'rotate-ccw', destructive: true },
];

function mobileComponents(pageTitle, state) {
  return [
    {
      id: 'root',
      component: 'AppShell',
      pageTitle,
      showBottomNav: 'always',
      bottomNav: 'mobile-nav',
      child: 'mobile-body',
      agentState: state,
    },
    {
      id: 'mobile-body',
      component: 'Column',
      children: [
        'mobile-header-row',
        'mobile-kpi-carousel',
        'mobile-alerts-heading',
        'mobile-alerts-list',
        'mobile-action-bar',
        'mobile-sheet',
        'mobile-fab',
      ],
    },
    {
      id: 'mobile-header-row',
      component: 'Row',
      justify: 'spaceBetween',
      align: 'center',
      children: ['mobile-tab-title', 'mobile-status-badge'],
    },
    { id: 'mobile-tab-title', component: 'Text', text: { path: '/mobile/sectionTitle' }, variant: 'h3' },
    {
      id: 'mobile-status-badge',
      component: 'Badge',
      text: { path: '/mobile/statusLabel' },
      variant: state === 'updated' ? 'success' : 'accent',
      dot: true,
    },
    {
      id: 'mobile-kpi-carousel',
      component: 'Carousel',
      perView: 1,
      gap: 12,
      indicators: 'dots',
      controls: true,
      children: ['mobile-kpi-open', 'mobile-kpi-mttr'],
    },
    {
      id: 'mobile-kpi-open',
      component: 'StatCard',
      label: 'Active Incidents',
      value: { path: '/mobile/openCount' },
      delta: { path: '/mobile/openDelta' },
      trend: 'down',
      sparkline: '6,5,5,4,3,2',
      agentState: state,
    },
    {
      id: 'mobile-kpi-mttr',
      component: 'StatCard',
      label: 'Median Ack Time',
      value: { path: '/mobile/ackMinutes' },
      suffix: 'm',
      delta: '-1.4m',
      trend: 'up',
      sparkline: '8,7,6,5,4,3',
      agentState: state,
    },
    { id: 'mobile-alerts-heading', component: 'Text', text: { path: '/mobile/listHeading' }, variant: 'h4' },
    {
      id: 'mobile-alerts-list',
      component: 'MobileList',
      variant: 'inset',
      interactive: true,
      items: { path: '/alerts' },
      action: {
        event: {
          name: 'mobile_select_alert',
          context: {
            activeTab: { path: '/mobile/activeTab' },
          },
        },
      },
    },
    {
      id: 'mobile-action-bar',
      component: 'Row',
      justify: 'spaceBetween',
      align: 'center',
      children: ['mobile-ack-btn', 'mobile-sheet-btn'],
    },
    {
      id: 'mobile-ack-btn',
      component: 'Button',
      variant: 'primary',
      child: 'mobile-ack-label',
      action: {
        event: {
          name: 'mobile_ack_top',
          context: {
            activeTab: { path: '/mobile/activeTab' },
          },
        },
      },
    },
    { id: 'mobile-ack-label', component: 'Text', text: 'Acknowledge Top Alert' },
    {
      id: 'mobile-sheet-btn',
      component: 'Button',
      variant: 'secondary',
      child: 'mobile-sheet-btn-label',
      action: { event: { name: 'mobile_open_sheet' } },
    },
    { id: 'mobile-sheet-btn-label', component: 'Text', text: 'Quick Actions' },
    {
      id: 'mobile-sheet',
      component: 'ActionSheet',
      title: 'Incident Triage',
      description: 'Run an on-call runbook action',
      open: { path: '/mobile/sheetOpen' },
      cancelLabel: 'Dismiss',
      items: { path: '/sheetItems' },
      action: { event: { name: 'mobile_sheet_action' } },
    },
    {
      id: 'mobile-fab',
      component: 'Fab',
      icon: 'plus',
      label: 'Escalate',
      variant: 'accent',
      size: 'md',
      position: 'bottom-right',
      action: { event: { name: 'mobile_escalate' } },
    },
    {
      id: 'mobile-nav',
      component: 'BottomNav',
      value: { path: '/mobile/activeTab' },
      variant: 'bar',
      items: { path: '/navItems' },
      action: {
        event: {
          name: 'mobile_switch_tab',
          context: {
            currentTab: { path: '/mobile/activeTab' },
          },
        },
      },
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

  if (pack === 'mobile') {
    const sid = surfaceId || 'studio-mobile';
    const pageTitle =
      prompt.trim().length > 0 && prompt.trim().length <= 42
        ? prompt.trim()
        : 'On-Call Companion';

    emit(
      producer.createSurface({
        surfaceId: sid,
        catalogId: MASON_MOBILE_CATALOG_ID,
        sendDataModel: true,
        theme: cleanTheme,
      }),
    );
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/activeTab', value: 'inbox' }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/sectionTitle', value: MOBILE_TAB_DATA.inbox.sectionTitle }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/listHeading', value: MOBILE_TAB_DATA.inbox.listHeading }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/statusLabel', value: 'Streaming' }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/openCount', value: 1 }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/openDelta', value: 'Syncing' }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/ackMinutes', value: 4.2 }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/sheetOpen', value: false }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/navItems', value: DEFAULT_MOBILE_NAV_ITEMS }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/sheetItems', value: DEFAULT_MOBILE_SHEET_ITEMS }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/alerts', value: [MOBILE_TAB_DATA.inbox.alerts[0]] }));
    emit(
      producer.updateComponents({
        surfaceId: sid,
        components: mobileComponents(pageTitle, 'streaming'),
      }),
    );

    await wait(delay, signal);
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/openCount', value: 3 }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/openDelta', value: '-2 vs 1h' }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/ackMinutes', value: 3.1 }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/alerts', value: MOBILE_TAB_DATA.inbox.alerts }));

    await wait(delay, signal);
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/statusLabel', value: 'Synced' }));
    emit(
      producer.updateComponents({
        surfaceId: sid,
        components: mobileComponents(pageTitle, 'updated'),
      }),
    );

    return { surfaceId: sid, catalogId: MASON_MOBILE_CATALOG_ID };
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
    return;
  }

  if (name === 'mobile_switch_tab') {
    const currentTab =
      typeof context.currentTab === 'string'
        ? context.currentTab
        : typeof dataModel?.mobile?.activeTab === 'string'
          ? dataModel.mobile.activeTab
          : 'inbox';
    const currentIdx = MOBILE_TAB_ORDER.indexOf(currentTab);
    const nextTab = MOBILE_TAB_ORDER[(currentIdx + 1) % MOBILE_TAB_ORDER.length];
    const tabPayload = MOBILE_TAB_DATA[nextTab] ?? MOBILE_TAB_DATA.inbox;

    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/activeTab', value: nextTab }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/sectionTitle', value: tabPayload.sectionTitle }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/listHeading', value: tabPayload.listHeading }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/statusLabel', value: `Tab: ${nextTab}` }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/alerts', value: tabPayload.alerts }));
    emit(
      producer.updateComponents({
        surfaceId: sid,
        components: mobileComponents('On-Call Companion', 'updated'),
      }),
    );
    return;
  }

  if (name === 'mobile_select_alert' || name === 'mobile_ack_top') {
    const currentAlerts = Array.isArray(dataModel?.alerts) ? dataModel.alerts : MOBILE_TAB_DATA.inbox.alerts;
    let ackedOne = false;
    const nextAlerts = currentAlerts.map((item) => {
      if (!ackedOne && item && item.badge !== 'Acked') {
        ackedOne = true;
        return { ...item, badge: 'Acked' };
      }
      return item;
    });
    const prevOpen = typeof dataModel?.mobile?.openCount === 'number' ? dataModel.mobile.openCount : 3;
    const nextOpen = ackedOne ? Math.max(0, prevOpen - 1) : prevOpen;

    emit(producer.updateDataModel({ surfaceId: sid, path: '/alerts', value: nextAlerts }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/openCount', value: nextOpen }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/openDelta', value: 'Acked' }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/statusLabel', value: 'Acknowledged' }));
    emit(
      producer.updateComponents({
        surfaceId: sid,
        components: mobileComponents('On-Call Companion', 'updated'),
      }),
    );
    return;
  }

  if (name === 'mobile_open_sheet') {
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/sheetOpen', value: true }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/statusLabel', value: 'Triage Open' }));
    emit(
      producer.updateComponents({
        surfaceId: sid,
        components: mobileComponents('On-Call Companion', 'updated'),
      }),
    );
    return;
  }

  if (name === 'mobile_sheet_action') {
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/sheetOpen', value: false }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/statusLabel', value: 'Runbook Dispatched' }));
    emit(
      producer.updateComponents({
        surfaceId: sid,
        components: mobileComponents('On-Call Companion', 'updated'),
      }),
    );
    return;
  }

  if (name === 'mobile_escalate') {
    const currentAlerts = Array.isArray(dataModel?.alerts) ? dataModel.alerts : MOBILE_TAB_DATA.inbox.alerts;
    const nextAlerts = [
      {
        id: `alert-esc-${currentAlerts.length + 1}`,
        label: 'Escalated Pager · Core API',
        subtitle: 'Paged secondary on-call',
        icon: 'bell',
        badge: 'SEV-1',
        chevron: true,
      },
      ...currentAlerts,
    ];
    const prevOpen = typeof dataModel?.mobile?.openCount === 'number' ? dataModel.mobile.openCount : 3;
    emit(producer.updateDataModel({ surfaceId: sid, path: '/alerts', value: nextAlerts }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/openCount', value: prevOpen + 1 }));
    emit(producer.updateDataModel({ surfaceId: sid, path: '/mobile/statusLabel', value: 'Escalated' }));
    emit(
      producer.updateComponents({
        surfaceId: sid,
        components: mobileComponents('On-Call Companion', 'updated'),
      }),
    );
  }
}
