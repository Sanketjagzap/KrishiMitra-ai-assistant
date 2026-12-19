import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import express from 'express';
import { randomUUID } from 'crypto';
import { closePools } from './database/config.js';
import { registerKrishiMitraTools } from './tools/knowledgeTools.js';

function createServerInstance(): McpServer {
  const server = new McpServer({
    name: 'krishimitra-mcp-server',
    version: '1.0.0',
  });
  registerKrishiMitraTools(server);
  return server;
}

async function runStdio(): Promise<void> {
  const server = createServerInstance();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('[KrishiMitra MCP] Running on stdio transport');

  const shutdown = async () => {
    await server.close().catch(() => undefined);
    await closePools();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

async function runHttp(): Promise<void> {
  const port = Number(process.env.MCP_HTTP_PORT || 5050);
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  const transports = new Map<string, StreamableHTTPServerTransport>();

  app.post('/mcp', async (req, res) => {
    try {
      const sessionId = req.headers['mcp-session-id'] as string | undefined;
      let transport: StreamableHTTPServerTransport | undefined;

      if (sessionId && transports.has(sessionId)) {
        transport = transports.get(sessionId)!;
      } else {
        transport = new StreamableHTTPServerTransport({
          sessionIdGenerator: () => randomUUID(),
          onsessioninitialized: (sid) => {
            transports.set(sid, transport!);
          },
        });
        transport.onclose = () => {
          if (transport?.sessionId) {
            transports.delete(transport.sessionId);
          }
        };
        const server = createServerInstance();
        await server.connect(transport);
      }

      await transport.handleRequest(req, res, req.body);
    } catch (err) {
      console.error('[KrishiMitra MCP HTTP] Error handling request:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal MCP HTTP transport error' });
      }
    }
  });

  app.get('/mcp', async (req, res) => {
    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    if (!sessionId || !transports.has(sessionId)) {
      res.status(400).send('Invalid or missing MCP session ID');
      return;
    }
    await transports.get(sessionId)!.handleRequest(req, res);
  });

  app.delete('/mcp', async (req, res) => {
    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    if (sessionId && transports.has(sessionId)) {
      await transports.get(sessionId)!.handleRequest(req, res);
      transports.delete(sessionId);
    }
    res.status(204).end();
  });

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'krishimitra-mcp-server', transport: 'streamable-http' });
  });

  app.listen(port, () => {
    console.error(`[KrishiMitra MCP] Running Streamable HTTP transport on http://localhost:${port}/mcp`);
  });

  const shutdown = async () => {
    for (const transport of transports.values()) {
      await transport.close().catch(() => undefined);
    }
    await closePools();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

const useHttp = process.argv.includes('--http');
(useHttp ? runHttp() : runStdio()).catch((err) => {
  console.error('[KrishiMitra MCP] Fatal startup error:', err);
  process.exit(1);
});
