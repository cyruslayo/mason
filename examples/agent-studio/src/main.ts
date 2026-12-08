import 'mason/tokens.css';
import { registerAll, registerLucideLibrary, toast, type ChatMessage } from 'mason';
import { fxTransition } from 'mason/kinetic';
import {
  createMasonThemeAdapter,
  createMasonWebRuntime,
  MASON_CATALOG_IDS,
  MASON_CATALOGS,
  MASON_CORE_CATALOG_ID,
  MASON_DASHBOARD_CATALOG_ID,
  MASON_EDITORIAL_CATALOG_ID,
  MASON_MOBILE_CATALOG_ID,
  type MasonMount,
  type MasonPackName,
} from 'mason/weaver';
import {
  createA2UITransportSession,
  createBasicCatalogV091Registration,
  createWeaverRuntime,
  createWeaverTraceRecorder,
  describeWeaverError,
  replayWeaverTrace,
  type WeaverRuntimeEvent,
} from '@cylayo/weaver-core';
import {
  createBrowserA2UIHttpSseTransport,
  describeWebRenderError,
  type BrowserA2UIHttpSseDiagnostic,
} from '@cylayo/weaver-web';

import { createBrowserMockFetch } from './browser-mock-fetch';
import './styles.css';

type StudioPackName = MasonPackName;

interface HealthPayload {
  ok: boolean;
  mode: 'mock' | 'live' | 'browser-mock';
  provider: string;
  model: string;
  packs: StudioPackName[];
}

const ACCENT_SWATCHES: ReadonlyArray<{ label: string; hex: string; onAccent: string }> = [
  { label: 'Indigo', hex: '#4f46e5', onAccent: '#ffffff' },
  { label: 'Emerald', hex: '#047857', onAccent: '#ffffff' },
  { label: 'Vermilion', hex: '#dc2626', onAccent: '#ffffff' },
  { label: 'Amber', hex: '#f59e0b', onAccent: '#111214' },
  { label: 'Cyan', hex: '#0e7490', onAccent: '#ffffff' },
];

const urlParams = new URLSearchParams(window.location.search);
const isStaticBuild = import.meta.env.VITE_STUDIO_STATIC === 'true';
const forceBrowserMode = isStaticBuild || urlParams.get('mode') === 'browser';
const rawDelay = urlParams.get('delay');
const parsedDelay = rawDelay !== null ? Number(rawDelay) : Number.NaN;
const browserDelayMs = Number.isFinite(parsedDelay) && parsedDelay >= 0 ? parsedDelay : 90;

registerAll();
registerLucideLibrary(isStaticBuild ? '../icons/lucide' : './icons/lucide');

const browserMockFetch = createBrowserMockFetch({ delayMs: browserDelayMs });
let backendFetch: typeof globalThis.fetch = forceBrowserMode ? browserMockFetch : globalThis.fetch;

const PACK_PROMPTS: Readonly<Record<StudioPackName, ReadonlyArray<{ label: string; prompt: string }>>> = {
  dashboard: [
    {
      label: 'Q4 SaaS Revenue Dashboard',
      prompt: 'Build a Q4 SaaS revenue & operations dashboard with KPIs, chart, accounts table, and approval cards.',
    },
    {
      label: 'Infra Telemetry Overview',
      prompt: 'Stream live infrastructure health KPIs, latency series, and pending scale-up actions.',
    },
  ],
  core: [
    {
      label: 'Incident Approval Flow',
      prompt: 'Create an interactive production release approval card with severity, note, and approve/reject actions.',
    },
    {
      label: 'Deploy Sign-Off Form',
      prompt: 'Stream a human-in-the-loop deployment gate requiring operator approval.',
    },
  ],
  editorial: [
    {
      label: 'Product Launch Page',
      prompt: 'Ship agent-native interfaces at 60fps',
    },
    {
      label: 'Developer Platform Brief',
      prompt: 'Composable A2UI surfaces for modern web teams',
    },
  ],
  mobile: [
    {
      label: 'On-Call Incident Inbox',
      prompt: 'On-Call Companion',
    },
    {
      label: 'Field-Ops Dispatch',
      prompt: 'Field-Ops Dispatch',
    },
    {
      label: 'Mobile Release Triage',
      prompt: 'Release Triage',
    },
  ],
};

const PACK_TO_CATALOG: Readonly<Record<StudioPackName, string>> = {
  dashboard: MASON_DASHBOARD_CATALOG_ID,
  core: MASON_CORE_CATALOG_ID,
  editorial: MASON_EDITORIAL_CATALOG_ID,
  mobile: MASON_MOBILE_CATALOG_ID,
};

const ROUTE_ID = 'mason-studio-route';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: Record<string, string>,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, v);
    }
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

const appRoot = document.getElementById('app');
if (!appRoot) {
  throw new Error('Missing #app root element');
}

// Application state
const compactMedia = window.matchMedia('(max-width: 860px)');
let activePack: StudioPackName = 'dashboard';
let activeViewport: 'full' | 'mobile' = 'full';
let activeThemeMode: 'dark' | 'light' = 'dark';
let activeAccent: string = ACCENT_SWATCHES[0].hex;
let activeOnAccent: string = ACCENT_SWATCHES[0].onAccent;
document.documentElement.style.setProperty('--fx-accent', activeAccent);
document.documentElement.style.setProperty('--fx-on-accent', activeOnAccent);
let activeSurfaceId: string | null = null;
let activeMount: MasonMount | null = null;
let activeAbortController: AbortController | null = null;
let diagnosticsExpanded = !compactMedia.matches;
let activeDiagTab: 'prompt' | 'trace' | 'log' = 'prompt';
let mobileView: 'console' | 'stage' = 'console';
let pendingChatPrompt = '';
let pendingChatMode: 'create' | 'edit' = 'create';
let chatMessages: ChatMessage[] = [];
const knownSurfaces = new Set<string>();

// Build shell DOM without HTML sinks
const shell = el('div', { class: 'studio-shell', 'data-mobile-view': mobileView });

// 1. Top <fx-navbar>
const navbar = el('fx-navbar', { sticky: '' });
const brandWrap = el('span', { class: 'brand-wrap', slot: 'brand' });
const brandTitle = el('span', undefined, 'Mason Agent Studio');
const modeBadge = el('fx-badge', { variant: 'accent', dot: '' }, 'Mock Stream');
brandWrap.append(brandTitle, modeBadge);

const navControls = el('div', { class: 'nav-controls', slot: 'actions' });

const packGroup = el('fx-button-group', {
  selection: 'single',
  size: 'sm',
  value: activePack,
  items: JSON.stringify([
    { value: 'dashboard', label: 'Dashboard' },
    { value: 'core', label: 'Core' },
    { value: 'editorial', label: 'Editorial' },
    { value: 'mobile', label: 'Mobile' },
  ]),
});

const swatchButtons: HTMLButtonElement[] = [];

function createSwatchGroup(): HTMLDivElement {
  const group = el('div', { class: 'swatch-group', role: 'group', 'aria-label': 'OKLCH Accent Swatches' });
  for (const swatch of ACCENT_SWATCHES) {
    const btn = el('button', {
      type: 'button',
      class: 'swatch-btn',
      title: `${swatch.label} (${swatch.hex})`,
      'aria-label': `Accent ${swatch.label}`,
      'aria-pressed': swatch.hex === activeAccent ? 'true' : 'false',
      'data-hex': swatch.hex,
      'data-on-accent': swatch.onAccent,
      'data-active': swatch.hex === activeAccent ? 'true' : 'false',
    });
    const dot = el('span', { class: 'swatch-dot', 'aria-hidden': 'true' });
    dot.style.backgroundColor = swatch.hex;
    btn.append(dot);
    swatchButtons.push(btn);
    group.append(btn);
  }
  return group;
}

const swatchGroup = createSwatchGroup();

const themeToggleBtn = el('fx-button', { size: 'sm', variant: 'secondary', 'aria-pressed': 'true' }, 'Light Mode');
const paletteBtn = el('fx-button', { size: 'sm', variant: 'ghost', title: 'Open Command Palette' }, '⌘K');

const navLinks = el('div', { class: 'studio-nav-links' });
const explorerLink = el('a', { class: 'studio-nav-link', href: '../' }, '← Explorer');
const storybookLink = el('a', { class: 'studio-nav-link', href: '../storybook/' }, 'Storybook ↗');
navLinks.append(explorerLink, storybookLink);

const mobileStudioMenuBtn = el('fx-icon-button', {
  class: 'mobile-studio-menu-btn',
  variant: 'secondary',
  size: 'md',
  label: 'Studio settings & navigation',
});
const mobileMenuIcon = el('fx-icon', { name: 'lucide:sliders-horizontal', size: 'sm' });
mobileStudioMenuBtn.append(mobileMenuIcon);

navControls.append(packGroup, swatchGroup, themeToggleBtn, paletteBtn, navLinks, mobileStudioMenuBtn);
navbar.append(brandWrap, navControls);

const mobileStudioBar = el('div', { class: 'mobile-studio-bar' });
const mobileViewTabs = el('div', { class: 'mobile-view-tabs', role: 'tablist', 'aria-label': 'Studio workspace view' });
const mobileConsoleTab = el('button', {
  type: 'button',
  class: 'mobile-view-tab',
  role: 'tab',
  'aria-selected': 'true',
  'data-view': 'console',
}, 'Console');
const mobileStageTab = el('button', {
  type: 'button',
  class: 'mobile-view-tab',
  role: 'tab',
  'aria-selected': 'false',
  'data-view': 'stage',
}, 'Live Stage');
mobileViewTabs.append(mobileConsoleTab, mobileStageTab);
const mobilePackSlot = el('div', { class: 'mobile-pack-slot' });
mobileStudioBar.append(mobileViewTabs, mobilePackSlot);

const mobileStudioDrawer = el('fx-drawer', {
  class: 'mobile-studio-drawer',
  side: 'right',
  size: 'sm',
  title: 'Studio Controls',
});
const drawerBody = el('div', { class: 'mobile-drawer-body' });
const drawerThemeBtn = el('fx-button', { size: 'sm', variant: 'secondary', 'aria-pressed': 'true' }, 'Light Mode');
const mobileSwatchGroup = createSwatchGroup();
const mobileNavLinks = el('div', { class: 'mobile-drawer-links' });
const mobileExplorerLink = el('a', { class: 'studio-nav-link', href: '../' }, '← Explorer');
const mobileStorybookLink = el('a', { class: 'studio-nav-link', href: '../storybook/' }, 'Storybook ↗');
mobileNavLinks.append(mobileExplorerLink, mobileStorybookLink);
drawerBody.append(
  el('div', { class: 'drawer-section-label' }, 'Accent Color'),
  mobileSwatchGroup,
  el('div', { class: 'drawer-section-label' }, 'Appearance'),
  drawerThemeBtn,
  el('div', { class: 'drawer-section-label' }, 'Navigate'),
  mobileNavLinks,
);
mobileStudioDrawer.append(drawerBody);

// 2. Main <fx-split-pane>
const splitPane = el('fx-split-pane', {
  class: 'workspace-split',
  position: '36',
  min: '25',
  max: '55',
});

// Left Pane: Agent Console
const consolePane = el('div', { class: 'console-pane', slot: 'start' });
const quickChipsRow = el('div', { class: 'quick-chips' });

const chatWrap = el('div', { class: 'chat-wrap' });
const chatThread = el('fx-chat-thread', {
  placeholder: 'Describe the UI to stream via A2UI SSE...',
  'empty-title': 'Send a prompt or pick a quick-start chip',
});
chatWrap.append(chatThread);

// Diagnostics Panel
const diagPanel = el('section', { class: 'diagnostics-panel' });
const diagHeader = el('div', { class: 'diagnostics-header' });
const diagTabs = el('fx-tabs', {
  value: 'prompt',
  variant: 'underline',
  items: JSON.stringify([
    { value: 'prompt', label: 'Live Prompt' },
    { value: 'trace', label: 'Trace & Replay' },
    { value: 'log', label: 'Stream Log' },
  ]),
});
const diagToggleBtn = el('fx-button', { size: 'sm', variant: 'ghost' }, diagnosticsExpanded ? 'Collapse' : 'Expand');
diagHeader.append(diagTabs, diagToggleBtn);

const diagBody = el('div', { class: 'diagnostics-body' });
diagBody.hidden = !diagnosticsExpanded;

// Tab 1: Live Prompt
const tabPromptPane = el('div', { class: 'diag-tab-pane' });
const promptToolbar = el('div', { class: 'diag-toolbar' });
const promptCharBadge = el('fx-badge', { variant: 'accent' }, '0 / 24,000 chars');
const promptCopyBtn = el('fx-copy-button', { label: 'Copy Prompt' });
promptToolbar.append(promptCharBadge, promptCopyBtn);
const promptPre = el('pre', { class: 'diag-pre' });
tabPromptPane.append(promptToolbar, promptPre);

// Tab 2: Trace & Replay
const tabTracePane = el('div', { class: 'diag-tab-pane', hidden: '' });
const traceToolbar = el('div', { class: 'diag-toolbar' });
const traceActions = el('div', { class: 'diag-actions' });
const traceCountBadge = el('fx-badge', { variant: 'default' }, '0 entries');
const replayResultBadge = el('fx-badge', { variant: 'default', hidden: '' }, '');
const replayBtn = el('fx-button', { size: 'sm', variant: 'primary' }, 'Replay & Verify');
const downloadTraceBtn = el('fx-button', { size: 'sm', variant: 'secondary' }, 'Download Trace JSON');
traceActions.append(replayBtn, downloadTraceBtn);
traceToolbar.append(traceCountBadge, replayResultBadge, traceActions);
const tracePre = el('pre', { class: 'diag-pre' }, 'Stream a surface to record Weaver trace entries.');
tabTracePane.append(traceToolbar, tracePre);

// Tab 3: Stream Log
const tabLogPane = el('div', { class: 'diag-tab-pane', hidden: '' });
const streamLogList = el('div', { class: 'stream-log-list' });
tabLogPane.append(streamLogList);

diagBody.append(tabPromptPane, tabTracePane, tabLogPane);
diagPanel.append(diagHeader, diagBody);

consolePane.append(quickChipsRow, chatWrap, diagPanel);

// Right Pane: Live A2UI Stage
const stagePane = el('div', { class: 'stage-pane', slot: 'end' });
const statusShader = el('fx-shader-surface', {
  class: 'stage-status-bar',
  variant: 'thinking-mesh',
  active: 'false',
});
const statusInner = el('div', { class: 'stage-status-inner' });
const stageStateBadge = el('fx-badge', { variant: 'default', dot: '' }, 'Idle');
const stageMeta = el('div', { class: 'stage-meta' });
const stageCatalogText = el('span', undefined, `Catalog: ${PACK_TO_CATALOG[activePack]}`);
const stageSurfaceText = el('span', undefined, 'Surface: —');
stageMeta.append(stageCatalogText, stageSurfaceText);

const viewportToggle = el('div', {
  class: 'viewport-toggle',
  role: 'group',
  'aria-label': 'Stage viewport frame',
});
const viewportFullBtn = el(
  'button',
  {
    type: 'button',
    class: 'viewport-toggle-btn',
    'data-viewport': 'full',
    'aria-pressed': 'true',
  },
  'Full',
);
const viewportMobileBtn = el(
  'button',
  {
    type: 'button',
    class: 'viewport-toggle-btn',
    'data-viewport': 'mobile',
    'aria-pressed': 'false',
  },
  'Mobile 390×844',
);
viewportToggle.append(viewportFullBtn, viewportMobileBtn);

statusInner.append(stageStateBadge, stageMeta, viewportToggle);
statusShader.append(statusInner);

const stageScroll = el('div', { class: 'stage-scroll' });
const emptyStage = el('div', { class: 'empty-stage' });
const emptyStateCard = el('fx-empty-state', {
  icon: 'sparkles',
  title: 'Ready to stream A2UI surfaces',
  description: 'Select a pack above and launch a prompt to stream Mason components over HTTP/SSE.',
});
const emptyActions = el('div', { slot: 'actions', class: 'diag-actions' });
const emptyLaunchDash = el('fx-button', { variant: 'primary', size: 'sm' }, 'Launch Dashboard Demo');
const emptyLaunchCore = el('fx-button', { variant: 'secondary', size: 'sm' }, 'Launch Core Approval');
const emptyLaunchMobile = el('fx-button', { variant: 'secondary', size: 'sm' }, 'Launch Mobile App');
emptyActions.append(emptyLaunchDash, emptyLaunchCore, emptyLaunchMobile);
emptyStateCard.append(emptyActions);
emptyStage.append(emptyStateCard);

const stageDeviceFrame = el('div', {
  class: 'stage-device-frame',
  'data-viewport': activeViewport,
});
const deviceStatusBar = el('div', { class: 'device-status-bar', 'aria-hidden': 'true' });
const devicePill = el('span', { class: 'device-pill' });
deviceStatusBar.append(devicePill);

const surfaceHost = el('div', { class: 'surface-host', hidden: '' });
stageDeviceFrame.append(deviceStatusBar, emptyStage, surfaceHost);
stageScroll.append(stageDeviceFrame);
stagePane.append(statusShader, stageScroll);

splitPane.append(consolePane, stagePane);

// 3. Command Palette & Toast Stack
const commandPalette = el('fx-command-palette', {
  hotkey: 'k',
  placeholder: 'Run studio command...',
});
const toastStack = el('fx-toast-stack', { position: 'bottom-right' });

shell.append(navbar, mobileStudioBar, splitPane, mobileStudioDrawer, commandPalette, toastStack);
appRoot.append(shell);

// Helpers for UI updates
function appendStreamLog(kind: string, detail: string, level: 'info' | 'error' = 'info') {
  const item = el('div', { class: 'stream-log-item', 'data-level': level });
  const left = el('span', undefined, `[${new Date().toLocaleTimeString()}] ${kind}`);
  const right = el('span', undefined, detail);
  item.append(left, right);
  streamLogList.prepend(item);
  while (streamLogList.childElementCount > 60) {
    streamLogList.lastElementChild?.remove();
  }
}

function setStreamState(label: string, variant: 'default' | 'accent' | 'success' | 'danger', streaming: boolean) {
  stageStateBadge.textContent = label;
  stageStateBadge.setAttribute('variant', variant);
  statusShader.setAttribute('active', streaming ? 'true' : 'false');
}

function syncChatMessages() {
  chatThread.setAttribute('messages', JSON.stringify(chatMessages));
}

function updateTraceCounter() {
  const trace = traceRecorder.getTrace();
  traceCountBadge.textContent = `${trace.entries.length} ${trace.entries.length === 1 ? 'entry' : 'entries'}`;
  const latest = trace.entries.slice(-3).map((entry) => `#${entry.seq} ${entry.kind} (${entry.outcome.ok ? 'ok' : 'err'})`);
  if (latest.length > 0) {
    tracePre.textContent = latest.join('\n');
  }
}

// Weaver Trace Recorder + Mason Web Runtime + HTTP/SSE Transport
const traceRecorder = createWeaverTraceRecorder();
const themeAdapter = createMasonThemeAdapter({ catalogIds: MASON_CATALOG_IDS });

function applyThemeToSurfaceHost() {
  const adapted = themeAdapter({
    catalogId: PACK_TO_CATALOG[activePack],
    theme: { mode: activeThemeMode, primaryColor: activeAccent, radius: 'md' },
  });
  for (const [prop, val] of Object.entries(adapted.customProperties)) {
    surfaceHost.style.setProperty(prop, val);
  }
  surfaceHost.style.setProperty('--fx-accent', activeAccent);
  surfaceHost.style.setProperty('--fx-on-accent', activeOnAccent);
  surfaceHost.setAttribute('data-theme', activeThemeMode);
}

const masonRuntime = createMasonWebRuntime({
  observer: (event: WeaverRuntimeEvent) => {
    traceRecorder.observer(event);
    updateTraceCounter();

    if (event.kind === 'message') {
      if (event.result.ok) {
        const op = event.result.value.operation;
        const sid = event.result.value.surfaceId;
        appendStreamLog(`SSE:${op}`, `surface=${sid}`);
        if (op === 'surfaceCreated') {
          knownSurfaces.add(sid);
          mountSurface(sid);
        }
      } else {
        const desc = describeWeaverError(event.result.error);
        appendStreamLog(`ERR:${desc.code}`, desc.summary, 'error');
      }
    } else if (event.kind === 'action') {
      appendStreamLog('ACTION', `${event.request.sourceComponentId} -> ${event.result.ok ? 'dispatched' : 'error'}`);
    }
  },
  onServerEvent: (handoff) => {
    void (async () => {
      const actionResult = {
        ok: true as const,
        value: {
          kind: 'serverEvent' as const,
          message: handoff.message,
          ...(handoff.metadata === undefined ? {} : { metadata: handoff.metadata }),
        },
      };
      const delivery = session.prepareActionDelivery(actionResult);
      if (!delivery.ok) {
        appendStreamLog('ACTION_ROUTE_ERR', delivery.error.code, 'error');
        return;
      }
      const sent = await transport.sendDelivery(delivery.value);
      if (!sent.ok) {
        appendStreamLog('SEND_ERR', sent.error.message, 'error');
        toast.show({ title: sent.error.message, variant: 'danger' });
      } else {
        toast.show({ title: `Action "${handoff.message.action.name}" synced`, variant: 'success' });
      }
    })();
  },
});

const session = createA2UITransportSession({ runtime: masonRuntime.runtime });

function setMobileView(view: 'console' | 'stage') {
  mobileView = view;
  shell.setAttribute('data-mobile-view', view);
  mobileConsoleTab.setAttribute('aria-selected', view === 'console' ? 'true' : 'false');
  mobileStageTab.setAttribute('aria-selected', view === 'stage' ? 'true' : 'false');
  if (compactMedia.matches) {
    splitPane.setAttribute('position', view === 'console' ? '100' : '0');
  }
}

function mountSurface(surfaceId: string) {
  if (compactMedia.matches) {
    setMobileView('stage');
  }
  mobileStageTab.setAttribute('data-has-surface', 'true');
  if (activeMount && activeSurfaceId === surfaceId) {
    activeMount.refresh();
    return;
  }
  if (activeMount) {
    activeMount.unmount();
    activeMount = null;
  }
  activeSurfaceId = surfaceId;
  emptyStage.hidden = true;
  surfaceHost.hidden = false;
  stageSurfaceText.textContent = `Surface: ${surfaceId}`;
  applyThemeToSurfaceHost();

  activeMount = masonRuntime.mount({
    surfaceId,
    target: surfaceHost,
    onError: (err) => {
      const desc = describeWebRenderError(err as Parameters<typeof describeWebRenderError>[0]);
      appendStreamLog(`RENDER_ERR:${desc.code}`, desc.summary, 'error');
      toast.show({ title: desc.summary, variant: 'danger' });
    },
  });
}

async function consumeActionSseResponse(res: Response) {
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/gu, '\n');

    let boundary;
    while ((boundary = buffer.indexOf('\n\n')) !== -1) {
      const block = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      let eventType = 'message';
      const dataLines: string[] = [];
      for (const line of block.split('\n')) {
        if (line.startsWith('event:')) eventType = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart());
      }
      if (dataLines.length > 0 && (eventType === 'message' || eventType === 'a2ui')) {
        try {
          const envelope: unknown = JSON.parse(dataLines.join('\n'));
          session.processInbound(ROUTE_ID, envelope);
          activeMount?.refresh();
        } catch {
          appendStreamLog('SSE_PARSE_ERR', 'Malformed action SSE frame', 'error');
        }
      }
    }
  }
}

const studioFetch: typeof globalThis.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

  if (url.endsWith('/api/chat') && init?.method === 'POST') {
    const baseBody = typeof init.body === 'string' ? JSON.parse(init.body) : {};
    const enrichedBody = {
      ...baseBody,
      prompt: pendingChatPrompt,
      pack: activePack,
      mode: pendingChatMode,
      surfaceId: `studio-${activePack}`,
      theme: { mode: activeThemeMode, primaryColor: activeAccent, radius: 'md' },
    };
    return backendFetch(input, {
      ...init,
      body: JSON.stringify(enrichedBody),
    });
  }

  if (url.endsWith('/api/action') && init?.method === 'POST') {
    const baseBody = typeof init.body === 'string' ? JSON.parse(init.body) : {};
    const sid = baseBody?.message?.action?.surfaceId ?? activeSurfaceId;
    const surfaceDataModel = sid ? masonRuntime.runtime.getSurface(sid)?.dataModel ?? {} : {};
    const res = await backendFetch(input, {
      ...init,
      body: JSON.stringify({
        ...baseBody,
        pack: activePack,
        surfaceId: sid,
        surfaceDataModel,
      }),
    });
    if (!res.ok) return res;
    const contentType = res.headers.get('Content-Type') ?? '';
    if (contentType.includes('text/event-stream')) {
      await consumeActionSseResponse(res);
      return new Response(null, { status: 200 });
    }
    return res;
  }

  return globalThis.fetch(input, init);
};

const transport = createBrowserA2UIHttpSseTransport({
  session,
  routeId: ROUTE_ID,
  streamUrl: '/api/chat',
  sendUrl: '/api/action',
  fetch: studioFetch,
  onDiagnostic: (diag: BrowserA2UIHttpSseDiagnostic) => {
    appendStreamLog(`TRANSPORT:${diag.code}`, diag.message, 'error');
  },
});

function refreshPromptDiagnostics() {
  const promptResult = masonRuntime.getPrompt(activePack);
  if (promptResult.ok) {
    const text = promptResult.value.text;
    promptCharBadge.textContent = `${text.length.toLocaleString()} / 24,000 chars`;
    promptCopyBtn.setAttribute('value', text);
    promptPre.textContent = text.slice(0, 1400) + (text.length > 1400 ? '\n... (truncated preview)' : '');
  } else {
    const desc = describeWeaverError(promptResult.error);
    promptCharBadge.textContent = `Error: ${desc.code}`;
    promptPre.textContent = desc.summary;
  }
}

function renderQuickChips() {
  quickChipsRow.replaceChildren();
  for (const item of PACK_PROMPTS[activePack]) {
    const chip = el('fx-chip', { variant: 'default', clickable: '' }, item.label);
    chip.addEventListener('click', () => {
      void sendPrompt(item.prompt);
    });
    quickChipsRow.append(chip);
  }
}

function setStageViewport(viewport: 'full' | 'mobile') {
  activeViewport = viewport;
  stageDeviceFrame.setAttribute('data-viewport', viewport);
  viewportFullBtn.setAttribute('aria-pressed', viewport === 'full' ? 'true' : 'false');
  viewportMobileBtn.setAttribute('aria-pressed', viewport === 'mobile' ? 'true' : 'false');
}

function switchPack(pack: StudioPackName) {
  activePack = pack;
  packGroup.setAttribute('value', pack);
  stageCatalogText.textContent = `Catalog: ${PACK_TO_CATALOG[pack]}`;
  if (pack === 'mobile') {
    setStageViewport('mobile');
  } else if (pack === 'dashboard' || pack === 'editorial') {
    setStageViewport('full');
  }
  renderQuickChips();
  refreshPromptDiagnostics();
}

function toggleThemeMode() {
  void fxTransition(() => {
    activeThemeMode = activeThemeMode === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', activeThemeMode);
    const label = activeThemeMode === 'dark' ? 'Light Mode' : 'Dark Mode';
    const pressed = activeThemeMode === 'dark' ? 'true' : 'false';
    themeToggleBtn.textContent = label;
    themeToggleBtn.setAttribute('aria-pressed', pressed);
    drawerThemeBtn.textContent = label;
    drawerThemeBtn.setAttribute('aria-pressed', pressed);
    applyThemeToSurfaceHost();
  });
}

function setAccentColor(hex: string, onAccent?: string) {
  const matched = ACCENT_SWATCHES.find((s) => s.hex === hex);
  const resolvedOnAccent = onAccent ?? matched?.onAccent ?? '#ffffff';
  void fxTransition(() => {
    activeAccent = hex;
    activeOnAccent = resolvedOnAccent;
    document.documentElement.style.setProperty('--fx-accent', hex);
    document.documentElement.style.setProperty('--fx-on-accent', resolvedOnAccent);
    for (const btn of swatchButtons) {
      const isMatch = btn.getAttribute('data-hex') === hex;
      btn.setAttribute('data-active', isMatch ? 'true' : 'false');
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    }
    applyThemeToSurfaceHost();
  });
}

function runTraceReplay() {
  const trace = traceRecorder.getTrace();
  const basic = createBasicCatalogV091Registration();
  const created = createWeaverRuntime({
    catalogs: [basic, ...MASON_CATALOGS],
    safety: { maxResolvedInstances: 4000 },
  });
  if (!created.ok) {
    toast.show({ title: `Replay runtime failed: ${created.error.code}`, variant: 'danger' });
    return;
  }
  const replay = replayWeaverTrace(trace, { runtime: created.value });
  const divergences = replay.steps.filter((step) => step.diverged).length;
  replayResultBadge.hidden = false;
  replayResultBadge.setAttribute('variant', divergences === 0 ? 'success' : 'danger');
  replayResultBadge.textContent = `${divergences} divergences`;
  if (divergences === 0) {
    toast.show({ title: `Replay verified: ${replay.steps.length} steps, 0 divergences`, variant: 'success' });
  } else {
    toast.show({ title: `Replay found ${divergences} divergences`, variant: 'danger' });
  }
}

function resetStage() {
  activeAbortController?.abort();
  if (activeMount) {
    activeMount.unmount();
    activeMount = null;
  }
  activeSurfaceId = null;
  surfaceHost.hidden = true;
  emptyStage.hidden = false;
  stageSurfaceText.textContent = 'Surface: —';
  setStreamState('Idle', 'default', false);
}

async function sendPrompt(promptText: string) {
  const trimmed = promptText.trim();
  if (!trimmed) return;

  if (activeAbortController) {
    activeAbortController.abort();
  }
  const controller = new AbortController();
  activeAbortController = controller;

  const targetSurfaceId = `studio-${activePack}`;
  pendingChatPrompt = trimmed;
  pendingChatMode = knownSurfaces.has(targetSurfaceId) ? 'edit' : 'create';

  const userMsg: ChatMessage = {
    id: `u-${Date.now()}`,
    role: 'user',
    text: trimmed,
    timestamp: new Date().toLocaleTimeString(),
  };
  const assistantId = `a-${Date.now()}`;
  const assistantMsg: ChatMessage = {
    id: assistantId,
    role: 'assistant',
    author: 'Mason Agent',
    text: `Streaming ${activePack} surface over HTTP/SSE...`,
    streaming: true,
  };
  chatMessages = [...chatMessages, userMsg, assistantMsg];
  syncChatMessages();
  chatThread.setAttribute('streaming', '');
  setStreamState('Streaming SSE...', 'accent', true);

  const result = await transport.run({ signal: controller.signal });

  chatThread.removeAttribute('streaming');
  if (activeAbortController === controller) {
    activeAbortController = null;
  }

  chatMessages = chatMessages.map((msg) => {
    if (msg.id !== assistantId) return msg;
    if (!result.ok) {
      return {
        ...msg,
        streaming: false,
        status: 'error',
        text: `Stream error (${result.error.code}): ${result.error.message}`,
      };
    }
    if (result.status === 'aborted') {
      return {
        ...msg,
        streaming: false,
        text: 'Stream stopped by operator.',
      };
    }
    return {
      ...msg,
      streaming: false,
      status: 'delivered',
      text: `Streamed ${activePack} surface (${targetSurfaceId}) via A2UI HTTP/SSE.`,
    };
  });
  syncChatMessages();

  if (result.ok && result.status === 'closed') {
    setStreamState('Updated', 'success', false);
  } else if (result.ok && result.status === 'aborted') {
    setStreamState('Aborted', 'default', false);
  } else if (!result.ok) {
    setStreamState('Error', 'danger', false);
    toast.show({ title: result.error.message, variant: 'danger' });
  }
}

// Event wiring
packGroup.addEventListener('fx-change', (evt) => {
  const detail = (evt as CustomEvent<{ value?: string }>).detail;
  if (
    detail?.value === 'dashboard' ||
    detail?.value === 'core' ||
    detail?.value === 'editorial' ||
    detail?.value === 'mobile'
  ) {
    switchPack(detail.value);
  }
});

viewportFullBtn.addEventListener('click', () => setStageViewport('full'));
viewportMobileBtn.addEventListener('click', () => setStageViewport('mobile'));

for (const btn of swatchButtons) {
  btn.addEventListener('click', () => {
    const hex = btn.getAttribute('data-hex');
    const onAccent = btn.getAttribute('data-on-accent') ?? undefined;
    if (hex) setAccentColor(hex, onAccent);
  });
}

themeToggleBtn.addEventListener('click', toggleThemeMode);
drawerThemeBtn.addEventListener('click', toggleThemeMode);
mobileStudioMenuBtn.addEventListener('click', () => mobileStudioDrawer.setAttribute('open', ''));
mobileConsoleTab.addEventListener('click', () => setMobileView('console'));
mobileStageTab.addEventListener('click', () => setMobileView('stage'));
mobileExplorerLink.addEventListener('click', () => mobileStudioDrawer.removeAttribute('open'));
mobileStorybookLink.addEventListener('click', () => mobileStudioDrawer.removeAttribute('open'));
paletteBtn.addEventListener('click', () => commandPalette.show());

chatThread.addEventListener('fx-send', (evt) => {
  const detail = (evt as CustomEvent<{ text?: string }>).detail;
  if (detail?.text) {
    void sendPrompt(detail.text);
  }
});

chatThread.addEventListener('fx-stop', () => {
  activeAbortController?.abort();
});

diagToggleBtn.addEventListener('click', () => {
  diagnosticsExpanded = !diagnosticsExpanded;
  diagBody.hidden = !diagnosticsExpanded;
  diagToggleBtn.textContent = diagnosticsExpanded ? 'Collapse' : 'Expand';
});

diagTabs.addEventListener('fx-change', (evt) => {
  const detail = (evt as CustomEvent<{ value?: string }>).detail;
  const val = detail?.value;
  if (val === 'prompt' || val === 'trace' || val === 'log') {
    activeDiagTab = val;
    tabPromptPane.hidden = activeDiagTab !== 'prompt';
    tabTracePane.hidden = activeDiagTab !== 'trace';
    tabLogPane.hidden = activeDiagTab !== 'log';
  }
});

replayBtn.addEventListener('click', runTraceReplay);

downloadTraceBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(traceRecorder.getTrace(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = el('a', { href: url, download: `weaver-trace-${Date.now()}.json` });
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
});

emptyLaunchDash.addEventListener('click', () => {
  switchPack('dashboard');
  void sendPrompt(PACK_PROMPTS.dashboard[0].prompt);
});

emptyLaunchCore.addEventListener('click', () => {
  switchPack('core');
  void sendPrompt(PACK_PROMPTS.core[0].prompt);
});

emptyLaunchMobile.addEventListener('click', () => {
  switchPack('mobile');
  void sendPrompt(PACK_PROMPTS.mobile[0].prompt);
});

commandPalette.setAttribute(
  'items',
  JSON.stringify([
    { id: 'pack-dashboard', label: 'Switch Pack: Dashboard', group: 'Packs', shortcut: '1' },
    { id: 'pack-core', label: 'Switch Pack: Core', group: 'Packs', shortcut: '2' },
    { id: 'pack-editorial', label: 'Switch Pack: Editorial', group: 'Packs', shortcut: '3' },
    { id: 'pack-mobile', label: 'Switch Pack: Mobile', group: 'Packs', shortcut: '4' },
    { id: 'toggle-viewport', label: 'Toggle Stage Viewport (Full / Mobile 390×844)', group: 'Stage', shortcut: 'M' },
    { id: 'toggle-theme', label: 'Toggle Light / Dark Theme', group: 'Appearance', shortcut: 'T' },
    { id: 'run-demo', label: 'Stream Quick Demo for Active Pack', group: 'Agent', shortcut: 'R' },
    { id: 'replay-trace', label: 'Replay & Verify Weaver Trace', group: 'Diagnostics', shortcut: 'V' },
    { id: 'reset-stage', label: 'Reset Live A2UI Stage', group: 'Stage' },
    { id: 'nav-explorer', label: '← Back to Component Explorer', group: 'Navigation' },
    { id: 'nav-storybook', label: 'Open Full Storybook ↗', group: 'Navigation' },
  ]),
);

commandPalette.addEventListener('fx-select', (evt) => {
  const detail = (evt as CustomEvent<{ id?: string }>).detail;
  switch (detail?.id) {
    case 'pack-dashboard':
      switchPack('dashboard');
      break;
    case 'pack-core':
      switchPack('core');
      break;
    case 'pack-editorial':
      switchPack('editorial');
      break;
    case 'pack-mobile':
      switchPack('mobile');
      break;
    case 'toggle-viewport':
      setStageViewport(activeViewport === 'full' ? 'mobile' : 'full');
      break;
    case 'toggle-theme':
      toggleThemeMode();
      break;
    case 'run-demo':
      void sendPrompt(PACK_PROMPTS[activePack][0].prompt);
      break;
    case 'replay-trace':
      diagTabs.setAttribute('value', 'trace');
      tabPromptPane.hidden = true;
      tabTracePane.hidden = false;
      tabLogPane.hidden = true;
      runTraceReplay();
      break;
    case 'reset-stage':
      resetStage();
      break;
    case 'nav-explorer':
      window.location.href = '../';
      break;
    case 'nav-storybook':
      window.open('../storybook/', '_blank', 'noopener');
      break;
  }
});

// Responsive split-pane orientation & pack placement
const syncSplitOrientation = () => {
  const isMobile = compactMedia.matches;
  splitPane.setAttribute('orientation', isMobile ? 'vertical' : 'horizontal');
  if (isMobile) {
    splitPane.setAttribute('min', '0');
    splitPane.setAttribute('max', '100');
    splitPane.setAttribute('position', mobileView === 'console' ? '100' : '0');
    if (packGroup.parentElement !== mobilePackSlot) {
      mobilePackSlot.append(packGroup);
    }
  } else {
    splitPane.setAttribute('min', '25');
    splitPane.setAttribute('max', '55');
    splitPane.setAttribute('position', '36');
    mobileStudioDrawer.removeAttribute('open');
    if (packGroup.parentElement !== navControls) {
      navControls.prepend(packGroup);
    }
  }
};
syncSplitOrientation();
compactMedia.addEventListener('change', syncSplitOrientation);

// Initial setup & automatic mode selection
renderQuickChips();
refreshPromptDiagnostics();

function activateBrowserMockMode(reason: string) {
  backendFetch = browserMockFetch;
  modeBadge.textContent = 'Browser Mock';
  modeBadge.setAttribute('variant', 'accent');
  modeBadge.title =
    'Deterministic in-browser A2UI v0.9.1 SSE stream. Clone the repo and run `npm run studio:server` to connect live LLM keys.';
  appendStreamLog('HEALTH', `mode=browser-mock (${reason}) delay=${browserDelayMs}ms`);
}

if (forceBrowserMode) {
  activateBrowserMockMode(isStaticBuild ? 'static-pages' : 'query-override');
} else {
  void (async () => {
    try {
      const res = await globalThis.fetch('/api/health', { signal: AbortSignal.timeout(1500) });
      if (!res.ok) {
        activateBrowserMockMode(`http-${res.status}`);
        return;
      }
      const health = (await res.json()) as HealthPayload;
      if (health.mode === 'live') {
        modeBadge.textContent = `Live: ${health.provider}`;
        modeBadge.setAttribute('variant', 'success');
      } else {
        modeBadge.textContent = 'Mock Stream';
        modeBadge.setAttribute('variant', 'accent');
      }
      appendStreamLog('HEALTH', `mode=${health.mode} provider=${health.provider} model=${health.model}`);
    } catch {
      activateBrowserMockMode('server-unreachable-fallback');
    }
  })();
}
