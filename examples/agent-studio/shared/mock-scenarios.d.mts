export const MASON_CORE_CATALOG_ID: string;
export const MASON_DASHBOARD_CATALOG_ID: string;
export const MASON_EDITORIAL_CATALOG_ID: string;
export const MASON_MOBILE_CATALOG_ID: string;
export const PACK_NAMES: readonly ['dashboard', 'core', 'editorial', 'mobile'];

export interface MockStreamOptions {
  prompt?: string;
  pack?: string;
  surfaceId?: string;
  theme?: {
    mode?: 'dark' | 'light';
    primaryColor?: string;
    radius?: 'sm' | 'md' | 'lg';
  };
  emit: (envelope: unknown) => void;
  delayMs?: number;
  signal?: AbortSignal;
}

export interface MockActionOptions {
  action?: {
    name?: string;
    surfaceId?: string;
    context?: Record<string, unknown>;
  };
  dataModel?: Record<string, unknown>;
  surfaceId?: string;
  emit: (envelope: unknown) => void;
  delayMs?: number;
  signal?: AbortSignal;
}

export function streamMockChat(
  options: MockStreamOptions,
): Promise<{ surfaceId: string; catalogId: string }>;

export function handleMockAction(options: MockActionOptions): Promise<void>;
