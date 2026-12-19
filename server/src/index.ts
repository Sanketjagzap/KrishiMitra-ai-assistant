import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { closeDbPool } from './config/database.js';
import { env, isOpenAiConfigured } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiRouter } from './routes/apiRoutes.js';
import { mcpClientService } from './services/mcpClientService.js';

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: [env.clientOrigin, 'http://localhost:5173', 'http://localhost:4173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

app.use('/api', apiRouter);

app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'API route not found' });
});

app.use(errorHandler);

const server = app.listen(env.port, async () => {
  console.log(`[KrishiMitra API] Listening on http://localhost:${env.port}`);
  console.log(
    `[KrishiMitra API] OpenAI Responses API: ${isOpenAiConfigured() ? `Configured (${env.openAiModel})` : 'NOT configured (set OPENAI_API_KEY)'}`
  );
  try {
    await mcpClientService.connect();
  } catch {
    console.warn('[KrishiMitra API] MCP server did not connect at startup; will retry on request.');
  }
});

const shutdown = async () => {
  console.log('\n[KrishiMitra API] Shutting down gracefully...');
  await mcpClientService.disconnect();
  await closeDbPool();
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
