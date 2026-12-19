import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import fs from 'fs';
import { env } from '../config/env.js';
import { McpStatus, McpToolSummary } from '../types/index.js';

class McpClientService {
  private client: Client | null = null;
  private transport: StdioClientTransport | StreamableHTTPClientTransport | null = null;
  private transportMode: 'stdio' | 'http' = 'stdio';
  private connectingPromise: Promise<void> | null = null;
  private cachedTools: McpToolSummary[] = [];
  private lastError: string | undefined;

  async connect(): Promise<void> {
    if (this.client && this.cachedTools.length > 0) {
      return;
    }
    if (this.connectingPromise) {
      return this.connectingPromise;
    }

    this.connectingPromise = this.doConnect();
    try {
      await this.connectingPromise;
    } finally {
      this.connectingPromise = null;
    }
  }

  private async doConnect(): Promise<void> {
    await this.disconnect();

    const client = new Client(
      {
        name: 'krishimitra-backend-client',
        version: '1.0.0',
      },
      {
        capabilities: {},
      }
    );

    try {
      if (env.mcpServerUrl) {
        this.transportMode = 'http';
        const transport = new StreamableHTTPClientTransport(new URL(env.mcpServerUrl));
        this.transport = transport;
        await client.connect(transport);
      } else {
        this.transportMode = 'stdio';
        if (!fs.existsSync(env.mcpServerEntryPath)) {
          throw new Error(
            `Compiled MCP server not found at ${env.mcpServerEntryPath}. Run "npm --prefix mcp-server run build".`
          );
        }

        const transport = new StdioClientTransport({
          command: process.execPath,
          args: [env.mcpServerEntryPath],
          env: {
            ...Object.fromEntries(
              Object.entries(process.env).filter((entry): entry is [string, string] => typeof entry[1] === 'string')
            ),
            MYSQL_HOST: env.mysqlHost,
            MYSQL_PORT: String(env.mysqlPort),
            MYSQL_USER: env.mysqlUser,
            MYSQL_PASSWORD: env.mysqlPassword,
            MYSQL_DATABASE: env.mysqlDatabase,
            MYSQL_READ_USER: env.mysqlReadUser,
            MYSQL_READ_PASSWORD: env.mysqlReadPassword,
          },
          stderr: 'inherit',
        });

        this.transport = transport;
        await client.connect(transport);
      }

      this.client = client;
      const listResult = await client.listTools();
      this.cachedTools = listResult.tools.map((tool) => ({
        name: tool.name,
        description: tool.description || '',
        inputSchema: (tool.inputSchema as Record<string, unknown>) || {
          type: 'object',
          properties: {},
        },
      }));
      this.lastError = undefined;
      console.log(
        `[MCP Client] Connected via ${this.transportMode} with ${this.cachedTools.length} tools.`
      );
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : 'Failed to connect to MCP server';
      console.error('[MCP Client] Connection failed:', this.lastError);
      await this.disconnect();
      throw err;
    }
  }

  async ensureConnected(): Promise<Client> {
    if (!this.client) {
      await this.connect();
    }
    if (!this.client) {
      throw new Error(this.lastError || 'MCP client is not connected.');
    }
    return this.client;
  }

  async listTools(): Promise<McpToolSummary[]> {
    const client = await this.ensureConnected();
    const result = await client.listTools();
    this.cachedTools = result.tools.map((tool) => ({
      name: tool.name,
      description: tool.description || '',
      inputSchema: (tool.inputSchema as Record<string, unknown>) || {
        type: 'object',
        properties: {},
      },
    }));
    return this.cachedTools;
  }

  async callTool<T = Record<string, unknown>>(
    name: string,
    args: Record<string, unknown> = {}
  ): Promise<T> {
    const client = await this.ensureConnected();
    const result = await client.callTool({ name, arguments: args });

    const contentItems = Array.isArray(result.content) ? result.content : [];
    const textItem = contentItems.find(
      (item): item is { type: 'text'; text: string } =>
        typeof item === 'object' && item !== null && 'type' in item && item.type === 'text'
    );

    let parsed: unknown = null;
    if (textItem?.text) {
      try {
        parsed = JSON.parse(textItem.text);
      } catch {
        parsed = { rawText: textItem.text };
      }
    }

    if (result.isError) {
      const errMsg =
        parsed && typeof parsed === 'object' && 'error' in parsed
          ? String((parsed as { error: unknown }).error)
          : `MCP tool "${name}" returned an error`;
      throw new Error(errMsg);
    }

    return parsed as T;
  }

  async getStatus(): Promise<McpStatus> {
    if (!this.client) {
      try {
        await this.connect();
      } catch (err) {
        return {
          connected: false,
          transport: env.mcpServerUrl ? 'http' : 'stdio',
          endpoint: env.mcpServerUrl || env.mcpServerEntryPath,
          toolCount: 0,
          tools: [],
          error: err instanceof Error ? err.message : 'MCP disconnected',
        };
      }
    }

    return {
      connected: Boolean(this.client),
      transport: this.transportMode,
      endpoint: env.mcpServerUrl || env.mcpServerEntryPath,
      toolCount: this.cachedTools.length,
      tools: this.cachedTools,
      error: this.lastError,
    };
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close().catch(() => undefined);
    }
    this.client = null;
    this.transport = null;
    this.cachedTools = [];
  }
}

export const mcpClientService = new McpClientService();
