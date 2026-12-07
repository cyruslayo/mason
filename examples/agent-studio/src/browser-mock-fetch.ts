import { handleMockAction, PACK_NAMES, streamMockChat } from '../shared/mock-scenarios.mjs';

export interface BrowserMockFetchOptions {
  delayMs?: number;
}

function createSseResponse(
  signal: AbortSignal | undefined,
  run: (emit: (envelope: unknown) => void, streamSignal: AbortSignal) => Promise<void>,
): Response {
  const encoder = new TextEncoder();
  const internalController = new AbortController();
  let seq = 0;
  let closed = false;

  const onExternalAbort = () => {
    internalController.abort();
  };
  if (signal) {
    if (signal.aborted) {
      internalController.abort();
    } else {
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const safeClose = () => {
        if (closed) return;
        closed = true;
        signal?.removeEventListener('abort', onExternalAbort);
        try {
          controller.close();
        } catch {
          // Stream already closed or cancelled.
        }
      };

      const emit = (envelope: unknown) => {
        if (closed || internalController.signal.aborted) return;
        seq += 1;
        const frame = `id: ${seq}\nevent: a2ui\ndata: ${JSON.stringify(envelope)}\n\n`;
        try {
          controller.enqueue(encoder.encode(frame));
        } catch {
          closed = true;
        }
      };

      void run(emit, internalController.signal)
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          if (err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'AbortError') {
            return;
          }
          if (!closed && !internalController.signal.aborted) {
            const msg = err instanceof Error ? err.message : String(err);
            try {
              controller.enqueue(encoder.encode(`: error: ${msg}\n\n`));
            } catch {
              // Ignore enqueue after close.
            }
          }
        })
        .finally(safeClose);
    },
    cancel() {
      closed = true;
      internalController.abort();
      signal?.removeEventListener('abort', onExternalAbort);
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
    },
  });
}

function parseBody(raw: BodyInit | null | undefined): Record<string, unknown> {
  if (typeof raw !== 'string' || !raw.trim()) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function resolvePathname(input: RequestInfo | URL): string {
  const raw = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  try {
    return new URL(raw, 'http://127.0.0.1').pathname;
  } catch {
    return raw.split('?')[0] ?? raw;
  }
}

export function createBrowserMockFetch(options: BrowserMockFetchOptions = {}): typeof globalThis.fetch {
  const delayMs =
    typeof options.delayMs === 'number' && Number.isFinite(options.delayMs) && options.delayMs >= 0
      ? options.delayMs
      : 90;

  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const pathname = resolvePathname(input);
    const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();

    if (method === 'GET' && pathname.endsWith('/api/health')) {
      return new Response(
        JSON.stringify({
          ok: true,
          mode: 'browser-mock',
          provider: 'browser',
          model: 'deterministic-a2ui-v0.9.1',
          packs: [...PACK_NAMES],
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        },
      );
    }

    if (method === 'POST' && pathname.endsWith('/api/chat')) {
      const body = parseBody(init?.body);
      const pack =
        typeof body.pack === 'string' && (PACK_NAMES as readonly string[]).includes(body.pack)
          ? body.pack
          : 'dashboard';
      const prompt = typeof body.prompt === 'string' ? body.prompt : '';
      const surfaceId = typeof body.surfaceId === 'string' ? body.surfaceId : undefined;
      const theme =
        body.theme && typeof body.theme === 'object'
          ? (body.theme as { mode?: 'dark' | 'light'; primaryColor?: string; radius?: 'sm' | 'md' | 'lg' })
          : undefined;

      return createSseResponse(init?.signal ?? undefined, async (emit, streamSignal) => {
        await streamMockChat({
          prompt,
          pack,
          surfaceId,
          theme,
          emit,
          delayMs,
          signal: streamSignal,
        });
      });
    }

    if (method === 'POST' && pathname.endsWith('/api/action')) {
      const body = parseBody(init?.body);
      const message =
        body.message && typeof body.message === 'object'
          ? (body.message as Record<string, unknown>)
          : undefined;
      const action =
        message?.action && typeof message.action === 'object'
          ? (message.action as { name?: string; surfaceId?: string; context?: Record<string, unknown> })
          : undefined;
      const metadata =
        body.metadata && typeof body.metadata === 'object'
          ? (body.metadata as Record<string, unknown>)
          : undefined;
      const clientDataModel =
        metadata?.a2uiClientDataModel && typeof metadata.a2uiClientDataModel === 'object'
          ? (metadata.a2uiClientDataModel as Record<string, unknown>)
          : undefined;
      const surfaces =
        clientDataModel?.surfaces && typeof clientDataModel.surfaces === 'object'
          ? (clientDataModel.surfaces as Record<string, Record<string, unknown>>)
          : undefined;
      const surfaceId =
        typeof action?.surfaceId === 'string'
          ? action.surfaceId
          : typeof body.surfaceId === 'string'
            ? body.surfaceId
            : undefined;
      const dataModel =
        (surfaceId && surfaces?.[surfaceId]) ||
        (body.surfaceDataModel && typeof body.surfaceDataModel === 'object'
          ? (body.surfaceDataModel as Record<string, unknown>)
          : {});

      return createSseResponse(init?.signal ?? undefined, async (emit, streamSignal) => {
        if (!action) return;
        await handleMockAction({
          action,
          dataModel,
          surfaceId,
          emit,
          delayMs,
          signal: streamSignal,
        });
      });
    }

    return globalThis.fetch(input, init);
  };
}
