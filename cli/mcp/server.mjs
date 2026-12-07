import { loadPackageJson } from '../manifests.mjs';
import {
  McpError,
  RESOURCES,
  TOOLS,
  callTool,
  getPrompt,
  listPrompts,
  readResource,
} from './handlers.mjs';

export const SUPPORTED_PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];

function formatResponse(id, result) {
  return JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n';
}

function formatError(id, code, message) {
  return JSON.stringify({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }) + '\n';
}

export function createMcpServer({
  input = process.stdin,
  output = process.stdout,
  cwd = process.cwd(),
} = {}) {
  const pkg = loadPackageJson();
  let buffer = '';
  let closed = false;
  let resolveClosed;
  const closedPromise = new Promise((resolve) => {
    resolveClosed = resolve;
  });

  function writeLine(line) {
    if (!closed) {
      output.write(line);
    }
  }

  function handleMessage(msg) {
    if (!msg || typeof msg !== 'object' || Array.isArray(msg)) {
      writeLine(formatError(null, -32600, 'Invalid Request'));
      return;
    }

    const hasId = Object.prototype.hasOwnProperty.call(msg, 'id');
    const id = hasId ? msg.id : undefined;

    if (msg.jsonrpc !== '2.0' || typeof msg.method !== 'string' || msg.method.length === 0) {
      if (hasId) {
        writeLine(formatError(id, -32600, 'Invalid Request'));
      }
      return;
    }

    // JSON-RPC notifications have no id and must not receive a response.
    if (!hasId || msg.method === 'notifications/initialized') {
      return;
    }

    const params = msg.params ?? {};

    try {
      switch (msg.method) {
        case 'initialize': {
          const clientVersion =
            typeof params.protocolVersion === 'string' ? params.protocolVersion : '';
          const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(clientVersion)
            ? clientVersion
            : '2025-03-26';
          writeLine(
            formatResponse(id, {
              protocolVersion,
              capabilities: {
                tools: {},
                resources: {},
                prompts: {},
              },
              serverInfo: {
                name: pkg.name,
                version: pkg.version,
              },
            }),
          );
          return;
        }

        case 'ping': {
          writeLine(formatResponse(id, {}));
          return;
        }

        case 'tools/list': {
          writeLine(formatResponse(id, { tools: TOOLS }));
          return;
        }

        case 'tools/call': {
          const result = callTool(params.name, params.arguments ?? {}, { cwd });
          writeLine(formatResponse(id, result));
          return;
        }

        case 'resources/list': {
          const resources = RESOURCES.map(({ uri, name, description, mimeType }) => ({
            uri,
            name,
            description,
            mimeType,
          }));
          writeLine(formatResponse(id, { resources }));
          return;
        }

        case 'resources/read': {
          const result = readResource(params.uri);
          writeLine(formatResponse(id, result));
          return;
        }

        case 'prompts/list': {
          writeLine(formatResponse(id, { prompts: listPrompts() }));
          return;
        }

        case 'prompts/get': {
          const result = getPrompt(params.name, params.arguments ?? {});
          writeLine(formatResponse(id, result));
          return;
        }

        default: {
          writeLine(formatError(id, -32601, `Method not found: ${msg.method}`));
        }
      }
    } catch (err) {
      if (err instanceof McpError) {
        writeLine(formatError(id, err.code, err.message));
      } else {
        writeLine(formatError(id, -32603, err instanceof Error ? err.message : String(err)));
      }
    }
  }

  function processLine(rawLine) {
    const line = rawLine.replace(/\r$/, '').trim();
    if (!line) return;
    let parsed;
    try {
      parsed = JSON.parse(line);
    } catch {
      writeLine(formatError(null, -32700, 'Parse error'));
      return;
    }
    handleMessage(parsed);
  }

  function onData(chunk) {
    buffer += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
    let nlIdx = buffer.indexOf('\n');
    while (nlIdx !== -1) {
      const line = buffer.slice(0, nlIdx);
      buffer = buffer.slice(nlIdx + 1);
      processLine(line);
      nlIdx = buffer.indexOf('\n');
    }
  }

  function shutdown() {
    if (closed) return;
    if (buffer.trim().length > 0) {
      processLine(buffer);
      buffer = '';
    }
    closed = true;
    input.off('data', onData);
    input.off('end', shutdown);
    input.off('close', shutdown);
    resolveClosed();
  }

  input.on('data', onData);
  input.on('end', shutdown);
  input.on('close', shutdown);
  if (typeof input.resume === 'function') {
    input.resume();
  }

  return {
    closed: closedPromise,
    close: shutdown,
  };
}
