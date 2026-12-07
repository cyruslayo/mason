/**
 * Verified golden A2UI v0.9.1 examples, one per Mason catalog pack.
 *
 * Each example is a compact, production-shaped message sequence built with the
 * canonical producer. `generateA2UIV091Prompt()` runs every example through a
 * fresh scratch runtime before it can appear in a prompt, so these must keep
 * the surface complete: every referenced child must exist and every bound
 * value must resolve. They demonstrate live DataBinding, `agentState`, a `List`
 * template with relative paths, and an outbound action.
 */

import { createA2UIV091Producer } from '@cylayo/weaver-core';
import type { A2UIV091PromptExample } from '@cylayo/weaver-core';

import {
  MASON_CORE_CATALOG_ID,
  MASON_DASHBOARD_CATALOG_ID,
  MASON_EDITORIAL_CATALOG_ID,
  MASON_MOBILE_CATALOG_ID,
} from './catalogs';

const producer = createA2UIV091Producer();

/** Mason's core pack: a live form with a bound field and a submit action. */
export const MASON_CORE_EXAMPLE: A2UIV091PromptExample = {
  title: 'Core: settings form with a bound field and a submit action',
  messages: [
    producer.createSurface({
      surfaceId: 'settings',
      catalogId: MASON_CORE_CATALOG_ID,
      theme: { mode: 'dark', primaryColor: '#5e6ad2', radius: 'md' },
    }),
    producer.updateDataModel({ surfaceId: 'settings', path: '/form/email', value: '' }),
    producer.updateComponents({
      surfaceId: 'settings',
      components: [
        { id: 'root', component: 'Column', children: ['title', 'email-field', 'submit'] },
        { id: 'title', component: 'Text', text: 'Notification settings', variant: 'h3' },
        {
          id: 'email-field',
          component: 'TextField',
          label: 'Email address',
          placeholder: 'you@example.com',
          value: { path: '/form/email' },
        },
        {
          id: 'submit',
          component: 'Button',
          variant: 'primary',
          child: 'submit-label',
          action: { event: { name: 'save_settings', context: { email: { path: '/form/email' } } } },
        },
        { id: 'submit-label', component: 'Text', text: 'Save changes' },
      ],
    }),
  ],
};

/** Mason's dashboard pack: live KPI + chart + a templated list of cards. */
export const MASON_DASHBOARD_EXAMPLE: A2UIV091PromptExample = {
  title: 'Dashboard: live KPIs, a chart and a templated list with agentState',
  messages: [
    producer.createSurface({
      surfaceId: 'ops',
      catalogId: MASON_DASHBOARD_CATALOG_ID,
      theme: { mode: 'dark' },
    }),
    producer.updateDataModel({ surfaceId: 'ops', path: '/kpi/revenue', value: 48200 }),
    producer.updateDataModel({
      surfaceId: 'ops',
      path: '/series',
      value: [
        {
          name: 'Requests',
          data: [
            { label: 'Mon', value: 120 },
            { label: 'Tue', value: 180 },
            { label: 'Wed', value: 150 },
          ],
        },
      ],
    }),
    producer.updateDataModel({
      surfaceId: 'ops',
      path: '/services',
      value: [
        { title: 'API', status: 'Healthy' },
        { title: 'Worker', status: 'Degraded' },
      ],
    }),
    producer.updateComponents({
      surfaceId: 'ops',
      components: [
        { id: 'root', component: 'Column', children: ['kpis', 'chart-card', 'services'] },
        {
          id: 'kpis',
          component: 'Row',
          children: ['revenue', 'uptime'],
        },
        {
          id: 'revenue',
          component: 'StatCard',
          label: 'Revenue',
          value: { path: '/kpi/revenue' },
          prefix: '$',
          trend: 'up',
          delta: '+12%',
          agentState: 'streaming',
        },
        { id: 'uptime', component: 'StatCard', label: 'Uptime', value: 99.98, suffix: '%', trend: 'neutral' },
        { id: 'chart-card', component: 'Card', child: 'trend-chart', agentState: 'updated' },
        {
          id: 'trend-chart',
          component: 'Chart',
          type: 'area',
          title: 'Requests',
          series: { path: '/series' },
        },
        {
          id: 'services',
          component: 'List',
          children: { componentId: 'service-card', path: '/services' },
        },
        {
          id: 'service-card',
          component: 'Card',
          child: 'service-body',
        },
        { id: 'service-body', component: 'Column', children: ['service-title', 'service-status'] },
        { id: 'service-title', component: 'Text', text: { path: 'title' }, variant: 'h4' },
        { id: 'service-status', component: 'Badge', text: { path: 'status' }, variant: 'accent' },
      ],
    }),
  ],
};

/** Mason's editorial pack: a hero, metrics band and pricing with an action. */
export const MASON_EDITORIAL_EXAMPLE: A2UIV091PromptExample = {
  title: 'Editorial: hero, metrics band and pricing tiers with an action',
  messages: [
    producer.createSurface({
      surfaceId: 'landing',
      catalogId: MASON_EDITORIAL_CATALOG_ID,
      theme: { mode: 'light', primaryColor: '#30a46c', radius: 'lg' },
    }),
    producer.updateDataModel({
      surfaceId: 'landing',
      path: '/tiers',
      value: [
        { name: 'Starter', monthlyPrice: 0, features: ['1 project', 'Community support'] },
        { name: 'Pro', monthlyPrice: 24, highlighted: true, features: ['Unlimited projects', 'Priority support'] },
      ],
    }),
    producer.updateComponents({
      surfaceId: 'landing',
      components: [
        {
          id: 'root',
          component: 'Column',
          children: ['hero', 'metrics', 'pricing'],
        },
        {
          id: 'hero',
          component: 'Hero',
          eyebrow: 'New',
          headline: 'Ship agent-native interfaces',
          subheadline: 'Compose live A2UI surfaces from Mason components.',
          primaryLabel: 'Start free',
          action: { event: { name: 'start_trial', context: { plan: 'pro' } } },
        },
        {
          id: 'metrics',
          component: 'MetricsBand',
          items: [
            { label: 'Teams', value: 2400, suffix: '+' },
            { label: 'Surfaces', value: 18000, suffix: '+' },
          ],
        },
        {
          id: 'pricing',
          component: 'PricingTable',
          title: 'Simple pricing',
          currency: '$',
          tiers: { path: '/tiers' },
          action: { event: { name: 'select_tier', context: { plan: 'pro' } } },
        },
      ],
    }),
  ],
};

/** Mason's mobile pack: adaptive app shell, KPI card, bound mobile list, bottom nav, and FAB. */
export const MASON_MOBILE_EXAMPLE: A2UIV091PromptExample = {
  title: 'Mobile: app shell with bound inbox list, bottom nav, and FAB action',
  messages: [
    producer.createSurface({
      surfaceId: 'mobile-home',
      catalogId: MASON_MOBILE_CATALOG_ID,
      theme: { mode: 'dark' },
    }),
    producer.updateDataModel({
      surfaceId: 'mobile-home',
      path: '/inbox',
      value: [
        { id: 'msg-1', label: 'Release v1.2.0', subtitle: 'Ready for review', icon: 'rocket', badge: 'New', chevron: true },
        { id: 'msg-2', label: 'Build checks', subtitle: 'All 117 tags green', icon: 'check', chevron: true },
      ],
    }),
    producer.updateComponents({
      surfaceId: 'mobile-home',
      components: [
        {
          id: 'root',
          component: 'AppShell',
          pageTitle: 'Inbox',
          showBottomNav: 'always',
          bottomNav: 'nav',
          child: 'content',
        },
        {
          id: 'content',
          component: 'Column',
          children: ['kpi', 'inbox-list', 'compose-fab'],
        },
        {
          id: 'kpi',
          component: 'StatCard',
          label: 'Unread Updates',
          value: 2,
          delta: 'Today',
          trend: 'up',
        },
        {
          id: 'inbox-list',
          component: 'MobileList',
          variant: 'inset',
          items: { path: '/inbox' },
          action: { event: { name: 'open_item' } },
        },
        {
          id: 'nav',
          component: 'BottomNav',
          value: 'inbox',
          items: [
            { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 2 },
            { id: 'tasks', label: 'Tasks', icon: 'check-square' },
            { id: 'settings', label: 'Settings', icon: 'settings' },
          ],
          action: { event: { name: 'switch_tab' } },
        },
        {
          id: 'compose-fab',
          component: 'Fab',
          icon: 'plus',
          label: 'Compose',
          action: { event: { name: 'compose_message' } },
        },
      ],
    }),
  ],
};

/** Every Mason golden example, in pack order. */
export const MASON_PROMPT_EXAMPLES = [
  MASON_CORE_EXAMPLE,
  MASON_DASHBOARD_EXAMPLE,
  MASON_EDITORIAL_EXAMPLE,
  MASON_MOBILE_EXAMPLE,
] as const;
