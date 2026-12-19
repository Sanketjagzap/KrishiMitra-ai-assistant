import { NextFunction, Request, Response } from 'express';
import { RowDataPacket } from 'mysql2/promise';
import { z } from 'zod';
import { checkDbHealth, queryDb, SqlParam } from '../config/database.js';
import { env, isOpenAiConfigured } from '../config/env.js';
import { generateStructuredReport, runChatAgent } from '../services/aiAgentService.js';
import { mcpClientService } from '../services/mcpClientService.js';
import { KnowledgeCategory } from '../types/index.js';

const CategoryEnum = z.enum([
  'crop',
  'disease',
  'fertilizer',
  'pest',
  'weather',
  'recommendation',
]);

const ChatRequestSchema = z.object({
  message: z.string().min(1, 'Please enter a farming question.').max(3000),
  language: z.enum(['auto', 'en', 'hi', 'mr']).default('auto'),
  conversationId: z.string().max(64).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(6000),
      })
    )
    .optional(),
});

const ReportRequestSchema = z.object({
  request: z.string().min(1, 'Please enter a report request.').max(1000),
  language: z.enum(['en', 'hi', 'mr']).default('en'),
  useAi: z.boolean().optional(),
  reportType: z
    .enum([
      'crop_diseases',
      'common_problems',
      'fertilizer_summary',
      'stored_queries',
      'queries_by_language',
      'pest_summary',
      'weather_summary',
      'crop_overview',
      'full_summary',
    ])
    .optional(),
  cropName: z.string().max(120).optional(),
});

const KnowledgeCreateSchema = z.object({
  category: CategoryEnum,
  data: z.record(z.unknown()),
});

const KnowledgeUpdateSchema = z.object({
  category: CategoryEnum,
  data: z.record(z.unknown()),
});

function escapeLike(val: string): string {
  return `%${val.replace(/[\\%_]/g, '\\$&')}%`;
}

// ----------------------------------------------------------------------------
// GET /api/health
// ----------------------------------------------------------------------------
export async function getHealth(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [dbStatus, mcpStatus] = await Promise.all([
      checkDbHealth(),
      mcpClientService.getStatus(),
    ]);

    res.json({
      status: dbStatus.connected ? 'ok' : 'degraded',
      service: 'krishimitra-server',
      timestamp: new Date().toISOString(),
      database: dbStatus,
      mcp: mcpStatus,
      ai: {
        configured: isOpenAiConfigured(),
        model: isOpenAiConfigured() ? env.openAiModel : null,
        api: 'openai-responses-api',
      },
    });
  } catch (err) {
    next(err);
  }
}

// ----------------------------------------------------------------------------
// GET /api/mcp/tools
// ----------------------------------------------------------------------------
export async function getMcpTools(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const status = await mcpClientService.getStatus();
    res.json({
      success: true,
      ...status,
    });
  } catch (err) {
    next(err);
  }
}

// ----------------------------------------------------------------------------
// GET /api/dashboard/stats
// ----------------------------------------------------------------------------
export async function getDashboardStats(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const stats = await mcpClientService.callTool<Record<string, unknown>>(
      'get_dashboard_stats',
      {}
    );
    res.json(stats);
  } catch (err) {
    next(err);
  }
}

// ----------------------------------------------------------------------------
// POST /api/chat
// ----------------------------------------------------------------------------
export async function handleChat(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = ChatRequestSchema.parse(req.body);
    const result = await runChatAgent(parsed);
    res.status(result.status === 'api_key_missing' ? 503 : 200).json({
      success: result.status !== 'api_key_missing',
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

// ----------------------------------------------------------------------------
// POST /api/reports/generate
// ----------------------------------------------------------------------------
export async function handleGenerateReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = ReportRequestSchema.parse(req.body);
    const report = await generateStructuredReport(parsed);
    res.json(report);
  } catch (err) {
    next(err);
  }
}

// ----------------------------------------------------------------------------
// GET /api/queries
// ----------------------------------------------------------------------------
export async function getQueries(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const conversationId = typeof req.query.conversationId === 'string' ? req.query.conversationId : undefined;
    const language =
      req.query.language === 'en' || req.query.language === 'hi' || req.query.language === 'mr'
        ? req.query.language
        : undefined;
    const status =
      req.query.status === 'answered' ||
      req.query.status === 'insufficient_data' ||
      req.query.status === 'error' ||
      req.query.status === 'api_key_missing'
        ? req.query.status
        : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const limit = Math.min(Math.max(Number(req.query.limit || 50), 1), 100);

    const result = await mcpClientService.callTool<Record<string, unknown>>(
      'get_farmer_query_history',
      {
        conversation_id: conversationId || undefined,
        language,
        status,
        search: search || undefined,
        limit,
      }
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

// ----------------------------------------------------------------------------
// GET /api/conversations
// ----------------------------------------------------------------------------
export async function getConversations(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rows = await queryDb<RowDataPacket[]>(`
      SELECT
        fq.conversation_id,
        COUNT(*) AS message_count,
        MIN(fq.created_at) AS started_at,
        MAX(fq.created_at) AS last_message_at,
        (
          SELECT user_question
          FROM farmer_queries f2
          WHERE f2.conversation_id = fq.conversation_id
          ORDER BY f2.created_at ASC, f2.id ASC
          LIMIT 1
        ) AS title,
        (
          SELECT response_language
          FROM farmer_queries f3
          WHERE f3.conversation_id = fq.conversation_id
          ORDER BY f3.created_at DESC, f3.id DESC
          LIMIT 1
        ) AS language
      FROM farmer_queries fq
      GROUP BY fq.conversation_id
      ORDER BY last_message_at DESC
      LIMIT 40
    `);
    res.json({ success: true, conversations: rows });
  } catch (err) {
    next(err);
  }
}

// ----------------------------------------------------------------------------
// GET /api/knowledge
// ----------------------------------------------------------------------------
export async function getKnowledge(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const category = (req.query.category as KnowledgeCategory) || 'crop';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const language =
      req.query.language === 'en' || req.query.language === 'hi' || req.query.language === 'mr'
        ? req.query.language
        : undefined;
    const cropId = req.query.cropId ? Number(req.query.cropId) : undefined;

    const whereParts: string[] = [];
    const params: SqlParam[] = [];
    let sql = '';

    if (category === 'crop') {
      if (search) {
        const p = escapeLike(search);
        whereParts.push(
          "(crop_name LIKE ? ESCAPE '\\\\' OR local_name_hi LIKE ? ESCAPE '\\\\' OR local_name_mr LIKE ? ESCAPE '\\\\' OR season LIKE ? ESCAPE '\\\\' OR description LIKE ? ESCAPE '\\\\')"
        );
        params.push(p, p, p, p, p);
      }
      if (language) {
        whereParts.push('language_code = ?');
        params.push(language);
      }
      const where = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
      sql = `SELECT * FROM crops ${where} ORDER BY id DESC`;
    } else if (category === 'disease') {
      if (search) {
        const p = escapeLike(search);
        whereParts.push(
          "(d.disease_name LIKE ? ESCAPE '\\\\' OR d.symptoms LIKE ? ESCAPE '\\\\' OR c.crop_name LIKE ? ESCAPE '\\\\' OR d.treatment_guidance LIKE ? ESCAPE '\\\\')"
        );
        params.push(p, p, p, p);
      }
      if (language) {
        whereParts.push('d.language_code = ?');
        params.push(language);
      }
      if (cropId) {
        whereParts.push('d.crop_id = ?');
        params.push(cropId);
      }
      const where = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
      sql = `SELECT d.*, c.crop_name FROM crop_diseases d LEFT JOIN crops c ON d.crop_id = c.id ${where} ORDER BY d.id DESC`;
    } else if (category === 'fertilizer') {
      if (search) {
        const p = escapeLike(search);
        whereParts.push(
          "(f.fertilizer_name LIKE ? ESCAPE '\\\\' OR f.primary_nutrients LIKE ? ESCAPE '\\\\' OR c.crop_name LIKE ? ESCAPE '\\\\' OR f.notes LIKE ? ESCAPE '\\\\')"
        );
        params.push(p, p, p, p);
      }
      if (language) {
        whereParts.push('f.language_code = ?');
        params.push(language);
      }
      if (cropId) {
        whereParts.push('f.crop_id = ?');
        params.push(cropId);
      }
      const where = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
      sql = `SELECT f.*, c.crop_name FROM fertilizers f LEFT JOIN crops c ON f.crop_id = c.id ${where} ORDER BY f.id DESC`;
    } else if (category === 'pest') {
      if (search) {
        const p = escapeLike(search);
        whereParts.push(
          "(p.pest_name LIKE ? ESCAPE '\\\\' OR p.symptoms LIKE ? ESCAPE '\\\\' OR c.crop_name LIKE ? ESCAPE '\\\\')"
        );
        params.push(p, p, p);
      }
      if (language) {
        whereParts.push('p.language_code = ?');
        params.push(language);
      }
      if (cropId) {
        whereParts.push('p.crop_id = ?');
        params.push(cropId);
      }
      const where = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
      sql = `SELECT p.*, c.crop_name FROM pest_information p LEFT JOIN crops c ON p.crop_id = c.id ${where} ORDER BY p.id DESC`;
    } else if (category === 'weather') {
      if (search) {
        const p = escapeLike(search);
        whereParts.push(
          "(w.title LIKE ? ESCAPE '\\\\' OR w.advisory LIKE ? ESCAPE '\\\\' OR w.condition_type LIKE ? ESCAPE '\\\\' OR c.crop_name LIKE ? ESCAPE '\\\\')"
        );
        params.push(p, p, p, p);
      }
      if (language) {
        whereParts.push('w.language_code = ?');
        params.push(language);
      }
      if (cropId) {
        whereParts.push('w.crop_id = ?');
        params.push(cropId);
      }
      const where = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
      sql = `SELECT w.*, c.crop_name FROM weather_guidance w LEFT JOIN crops c ON w.crop_id = c.id ${where} ORDER BY w.id DESC`;
    } else if (category === 'recommendation') {
      if (search) {
        const p = escapeLike(search);
        whereParts.push(
          "(r.recommendation_title LIKE ? ESCAPE '\\\\' OR r.problem_summary LIKE ? ESCAPE '\\\\' OR r.recommendation_text LIKE ? ESCAPE '\\\\' OR c.crop_name LIKE ? ESCAPE '\\\\')"
        );
        params.push(p, p, p, p);
      }
      if (language) {
        whereParts.push('r.language_code = ?');
        params.push(language);
      }
      if (cropId) {
        whereParts.push('r.crop_id = ?');
        params.push(cropId);
      }
      const where = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
      sql = `SELECT r.*, c.crop_name FROM farming_recommendations r LEFT JOIN crops c ON r.crop_id = c.id ${where} ORDER BY r.id DESC`;
    } else {
      res.status(400).json({ success: false, error: `Invalid category: ${category}` });
      return;
    }

    const records = await queryDb<RowDataPacket[]>(sql, params);
    res.json({ success: true, category, count: records.length, records });
  } catch (err) {
    next(err);
  }
}

// ----------------------------------------------------------------------------
// POST /api/knowledge (via MCP add_farming_knowledge)
// ----------------------------------------------------------------------------
export async function createKnowledge(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = KnowledgeCreateSchema.parse(req.body);
    const result = await mcpClientService.callTool<Record<string, unknown>>(
      'add_farming_knowledge',
      parsed
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

// ----------------------------------------------------------------------------
// PUT /api/knowledge/:id (via MCP update_farming_knowledge)
// ----------------------------------------------------------------------------
export async function updateKnowledge(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ success: false, error: 'Invalid numeric ID' });
      return;
    }
    const parsed = KnowledgeUpdateSchema.parse(req.body);
    const result = await mcpClientService.callTool<Record<string, unknown>>(
      'update_farming_knowledge',
      {
        category: parsed.category,
        id,
        data: parsed.data,
      }
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

// ----------------------------------------------------------------------------
// DELETE /api/knowledge/:id (via MCP delete_farming_knowledge)
// ----------------------------------------------------------------------------
export async function deleteKnowledge(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ success: false, error: 'Invalid numeric ID' });
      return;
    }
    const category = CategoryEnum.parse(req.query.category || req.body?.category);
    const result = await mcpClientService.callTool<Record<string, unknown>>(
      'delete_farming_knowledge',
      { category, id }
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

// ----------------------------------------------------------------------------
// Dedicated read endpoints
// ----------------------------------------------------------------------------
export async function getCrops(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const records = await queryDb<RowDataPacket[]>('SELECT * FROM crops ORDER BY id ASC');
    res.json({ success: true, count: records.length, records });
  } catch (err) {
    next(err);
  }
}

export async function getDiseases(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const records = await queryDb<RowDataPacket[]>(
      `SELECT d.*, c.crop_name
       FROM crop_diseases d
       LEFT JOIN crops c ON d.crop_id = c.id
       ORDER BY FIELD(d.severity, 'high', 'medium', 'low'), d.id ASC`
    );
    res.json({ success: true, count: records.length, records });
  } catch (err) {
    next(err);
  }
}

export async function getFertilizers(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const records = await queryDb<RowDataPacket[]>(
      `SELECT f.*, c.crop_name
       FROM fertilizers f
       LEFT JOIN crops c ON f.crop_id = c.id
       ORDER BY f.id ASC`
    );
    res.json({ success: true, count: records.length, records });
  } catch (err) {
    next(err);
  }
}
