import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../../.env'), override: true });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',

  openAiApiKey: (process.env.OPENAI_API_KEY || '').trim(),
  openAiModel: (process.env.OPENAI_MODEL || 'gpt-4o-mini').trim(),

  mysqlHost: process.env.MYSQL_HOST || 'localhost',
  mysqlPort: Number(process.env.MYSQL_PORT || 3306),
  mysqlUser: process.env.MYSQL_USER || 'root',
  mysqlPassword: process.env.MYSQL_PASSWORD || '',
  mysqlDatabase: process.env.MYSQL_DATABASE || 'krishimitra_db',
  mysqlReadUser: process.env.MYSQL_READ_USER || process.env.MYSQL_USER || 'root',
  mysqlReadPassword:
    process.env.MYSQL_READ_PASSWORD !== undefined
      ? process.env.MYSQL_READ_PASSWORD
      : process.env.MYSQL_PASSWORD || '',

  mcpServerUrl: (process.env.MCP_SERVER_URL || '').trim(),
  mcpUseRemoteTool: process.env.MCP_USE_REMOTE_TOOL === 'true',
  mcpServerEntryPath: path.resolve(__dirname, '../../../mcp-server/dist/index.js'),
};

export function isOpenAiConfigured(): boolean {
  return env.openAiApiKey.length > 0 && env.openAiModel.length > 0;
}
