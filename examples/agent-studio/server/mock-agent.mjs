/**
 * Node wrapper around `../shared/mock-scenarios.mjs` so `server.mjs` honors
 * `process.env.MOCK_DELAY_MS` while sharing 100% of the A2UI scenario logic
 * with the browser-only mock transport.
 */

import {
  handleMockAction as handleSharedAction,
  streamMockChat as streamSharedChat,
} from '../shared/mock-scenarios.mjs';

function resolveEnvDelay(explicitMs) {
  if (typeof explicitMs === 'number' && Number.isFinite(explicitMs) && explicitMs >= 0) {
    return explicitMs;
  }
  const envVal = Number(process.env.MOCK_DELAY_MS ?? 120);
  return Number.isFinite(envVal) && envVal >= 0 ? envVal : 120;
}

export function streamMockChat(options) {
  return streamSharedChat({
    ...options,
    delayMs: resolveEnvDelay(options?.delayMs),
  });
}

export function handleMockAction(options) {
  return handleSharedAction({
    ...options,
    delayMs: resolveEnvDelay(options?.delayMs),
  });
}
