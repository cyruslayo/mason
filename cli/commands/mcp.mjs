import { createMcpServer } from '../mcp/server.mjs';

export function buildMcpConfigSnippet() {
  return {
    mcpServers: {
      mason: {
        command: 'npx',
        args: ['-y', 'mason-design-system', 'mcp'],
      },
    },
  };
}

export async function runMcpCommand(_args, flags) {
  if (flags['print-config']) {
    const client = typeof flags.client === 'string' ? flags.client.toLowerCase() : 'generic';
    if (client === 'codex') {
      console.log(
        [
          '[mcp_servers.mason]',
          'command = "npx"',
          'args = ["-y", "mason-design-system", "mcp"]',
        ].join('\n'),
      );
      return 0;
    }
    console.log(JSON.stringify(buildMcpConfigSnippet(), null, 2));
    return 0;
  }

  const server = createMcpServer({
    input: process.stdin,
    output: process.stdout,
    cwd: process.cwd(),
  });

  const onSignal = () => server.close();
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  await server.closed;

  process.off('SIGINT', onSignal);
  process.off('SIGTERM', onSignal);
  return 0;
}
