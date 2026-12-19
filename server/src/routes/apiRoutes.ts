import { Router } from 'express';
import {
  createKnowledge,
  deleteKnowledge,
  getConversations,
  getCrops,
  getDashboardStats,
  getDiseases,
  getFertilizers,
  getHealth,
  getKnowledge,
  getMcpTools,
  getQueries,
  handleChat,
  handleGenerateReport,
  updateKnowledge,
} from '../controllers/apiController.js';

export const apiRouter = Router();

apiRouter.get('/health', getHealth);
apiRouter.get('/mcp/tools', getMcpTools);
apiRouter.get('/dashboard/stats', getDashboardStats);

apiRouter.post('/chat', handleChat);
apiRouter.get('/conversations', getConversations);
apiRouter.get('/queries', getQueries);

apiRouter.post('/reports/generate', handleGenerateReport);

apiRouter.get('/knowledge', getKnowledge);
apiRouter.post('/knowledge', createKnowledge);
apiRouter.put('/knowledge/:id', updateKnowledge);
apiRouter.delete('/knowledge/:id', deleteKnowledge);

apiRouter.get('/crops', getCrops);
apiRouter.get('/diseases', getDiseases);
apiRouter.get('/fertilizers', getFertilizers);
