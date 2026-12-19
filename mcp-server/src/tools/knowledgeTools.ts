import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { RowDataPacket } from 'mysql2/promise';
import { z } from 'zod';
import { executeReadQuery, executeWriteQuery, SqlParam } from '../database/config.js';
import {
  buildOrLikeClause,
  errorToolResult,
  expandSearchTerms,
  jsonToolResult,
  likeParam,
} from './helpers.js';

const LanguageEnum = z.enum(['en', 'hi', 'mr']);
const VerificationEnum = z.enum(['verified', 'needs_review', 'sample']);
const KnowledgeCategoryEnum = z.enum([
  'crop',
  'disease',
  'fertilizer',
  'pest',
  'weather',
  'recommendation',
]);

// ============================================================================
// Validated write schemas per knowledge category
// ============================================================================
const CropPayloadSchema = z.object({
  crop_name: z.string().min(1).max(100),
  local_name_hi: z.string().max(120).optional().nullable(),
  local_name_mr: z.string().max(120).optional().nullable(),
  scientific_name: z.string().max(140).optional().nullable(),
  season: z.string().min(1).max(100),
  soil_type: z.string().max(180).optional().nullable(),
  water_requirement: z.string().max(180).optional().nullable(),
  growing_duration_days: z.string().max(60).optional().nullable(),
  description: z.string().min(1).max(5000),
  language_code: LanguageEnum.default('en'),
  verification_status: VerificationEnum.default('needs_review'),
});

const DiseasePayloadSchema = z.object({
  crop_id: z.number().int().positive().optional().nullable(),
  disease_name: z.string().min(1).max(160),
  disease_type: z
    .enum(['fungal', 'bacterial', 'viral', 'physiological', 'nutrient_deficiency', 'other'])
    .default('other'),
  symptoms: z.string().min(1).max(5000),
  causes: z.string().max(5000).optional().nullable(),
  prevention: z.string().max(5000).optional().nullable(),
  treatment_guidance: z.string().min(1).max(5000),
  severity: z.enum(['low', 'medium', 'high']).default('medium'),
  expert_verification_required: z.boolean().default(true),
  language_code: LanguageEnum.default('en'),
  verification_status: VerificationEnum.default('needs_review'),
});

const FertilizerPayloadSchema = z.object({
  crop_id: z.number().int().positive().optional().nullable(),
  fertilizer_name: z.string().min(1).max(160),
  fertilizer_type: z
    .enum(['organic', 'bio', 'mineral', 'micronutrient', 'soil_amendment'])
    .default('organic'),
  primary_nutrients: z.string().min(1).max(180),
  application_stage: z.string().max(180).optional().nullable(),
  application_method: z.string().max(5000).optional().nullable(),
  safety_notes: z.string().max(5000).optional().nullable(),
  notes: z.string().max(5000).optional().nullable(),
  language_code: LanguageEnum.default('en'),
  verification_status: VerificationEnum.default('needs_review'),
});

const PestPayloadSchema = z.object({
  crop_id: z.number().int().positive().optional().nullable(),
  pest_name: z.string().min(1).max(160),
  symptoms: z.string().min(1).max(5000),
  identification_notes: z.string().max(5000).optional().nullable(),
  cultural_control: z.string().max(5000).optional().nullable(),
  biological_control: z.string().max(5000).optional().nullable(),
  monitoring_advice: z.string().max(5000).optional().nullable(),
  safety_warning: z.string().max(5000).optional().nullable(),
  language_code: LanguageEnum.default('en'),
  verification_status: VerificationEnum.default('needs_review'),
});

const WeatherPayloadSchema = z.object({
  crop_id: z.number().int().positive().optional().nullable(),
  condition_type: z
    .enum([
      'heavy_rain',
      'drought',
      'heatwave',
      'cold_wave',
      'high_humidity',
      'frost',
      'wind',
      'normal',
    ])
    .default('normal'),
  title: z.string().min(1).max(180),
  advisory: z.string().min(1).max(5000),
  precautions: z.string().max(5000).optional().nullable(),
  season: z.string().max(100).optional().nullable(),
  language_code: LanguageEnum.default('en'),
  verification_status: VerificationEnum.default('needs_review'),
});

const RecommendationPayloadSchema = z.object({
  crop_id: z.number().int().positive().optional().nullable(),
  disease_id: z.number().int().positive().optional().nullable(),
  pest_id: z.number().int().positive().optional().nullable(),
  problem_summary: z.string().min(1).max(220),
  recommendation_title: z.string().min(1).max(200),
  recommendation_text: z.string().min(1).max(5000),
  category: z
    .enum(['disease', 'pest', 'nutrient', 'irrigation', 'weather', 'soil', 'general'])
    .default('general'),
  confidence_note: z.string().max(255).optional().nullable(),
  expert_consultation_required: z.boolean().default(true),
  language_code: LanguageEnum.default('en'),
  verification_status: VerificationEnum.default('needs_review'),
});

export function registerKrishiMitraTools(server: McpServer): void {
  // --------------------------------------------------------------------------
  // 1. search_crop_knowledge
  // --------------------------------------------------------------------------
  server.tool(
    'search_crop_knowledge',
    'Search crop profiles and agronomy details by crop name (supports English, Hindi, and Marathi aliases), season, or keyword.',
    {
      query: z.string().min(1).max(160).describe('Crop name or keyword such as Onion, प्याज, कांदा, Wheat, Soybean, Tomato, Cotton.'),
      language_code: LanguageEnum.optional().describe('Optional filter to match original record language.'),
      limit: z.number().int().min(1).max(25).default(10),
    },
    { readOnlyHint: true },
    async ({ query, language_code, limit }) => {
      try {
        const terms = expandSearchTerms(query);
        const { clause, params } = buildOrLikeClause(
          ['crop_name', 'local_name_hi', 'local_name_mr', 'scientific_name', 'season', 'description'],
          terms
        );

        let sql = `
          SELECT id, crop_name, local_name_hi, local_name_mr, scientific_name,
                 season, soil_type, water_requirement, growing_duration_days,
                 description, language_code, verification_status, created_at, updated_at
          FROM crops
          WHERE ${clause}
        `;
        const sqlParams: SqlParam[] = [...params];

        if (language_code) {
          sql += ' AND language_code = ?';
          sqlParams.push(language_code);
        }
        sql += ' ORDER BY id ASC LIMIT ?';
        sqlParams.push(limit);

        const rows = await executeReadQuery<RowDataPacket[]>(sql, sqlParams);
        return jsonToolResult({
          success: true,
          tool: 'search_crop_knowledge',
          query,
          count: rows.length,
          records: rows,
        });
      } catch (err) {
        return errorToolResult('search_crop_knowledge', err);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 2. search_crop_diseases
  // --------------------------------------------------------------------------
  server.tool(
    'search_crop_diseases',
    'Search crop diseases by crop name, disease name, or visible symptoms (e.g., yellow leaves, spots, blight, rust, कांद्याची पाने पिवळी).',
    {
      crop_name: z.string().max(120).optional().describe('Optional crop name filter (English, Hindi, or Marathi).'),
      symptom_or_disease: z.string().max(200).optional().describe('Symptoms or disease name to match.'),
      language_code: LanguageEnum.optional(),
      limit: z.number().int().min(1).max(30).default(12),
    },
    { readOnlyHint: true },
    async ({ crop_name, symptom_or_disease, language_code, limit }) => {
      try {
        const whereParts: string[] = [];
        const params: SqlParam[] = [];

        if (crop_name && crop_name.trim()) {
          const cropTerms = expandSearchTerms(crop_name);
          const cropLike = buildOrLikeClause(
            ['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'd.disease_name', 'd.symptoms'],
            cropTerms
          );
          whereParts.push(cropLike.clause);
          params.push(...cropLike.params);
        }

        if (symptom_or_disease && symptom_or_disease.trim()) {
          const symTerms = expandSearchTerms(symptom_or_disease);
          const symLike = buildOrLikeClause(
            ['d.disease_name', 'd.symptoms', 'd.causes', 'd.prevention', 'd.treatment_guidance'],
            symTerms
          );
          whereParts.push(symLike.clause);
          params.push(...symLike.params);
        }

        if (language_code) {
          whereParts.push('d.language_code = ?');
          params.push(language_code);
        }

        const whereSql = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';
        const sql = `
          SELECT d.id, d.crop_id, c.crop_name, c.local_name_hi, c.local_name_mr,
                 d.disease_name, d.disease_type, d.symptoms, d.causes, d.prevention,
                 d.treatment_guidance, d.severity, d.expert_verification_required,
                 d.language_code, d.verification_status, d.created_at
          FROM crop_diseases d
          LEFT JOIN crops c ON d.crop_id = c.id
          ${whereSql}
          ORDER BY FIELD(d.severity, 'high', 'medium', 'low'), d.id ASC
          LIMIT ?
        `;
        params.push(limit);

        const rows = await executeReadQuery<RowDataPacket[]>(sql, params);
        return jsonToolResult({
          success: true,
          tool: 'search_crop_diseases',
          filters: { crop_name, symptom_or_disease, language_code },
          count: rows.length,
          records: rows,
        });
      } catch (err) {
        return errorToolResult('search_crop_diseases', err);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. search_fertilizer_information
  // --------------------------------------------------------------------------
  server.tool(
    'search_fertilizer_information',
    'Search fertilizer and nutrient guidance by crop name, nutrient (N, P, K, sulphur, zinc), or fertilizer name.',
    {
      crop_name: z.string().max(120).optional().describe('Optional crop name filter.'),
      nutrient_or_name: z.string().max(160).optional().describe('Fertilizer name, type, or nutrient keyword.'),
      language_code: LanguageEnum.optional(),
      limit: z.number().int().min(1).max(30).default(12),
    },
    { readOnlyHint: true },
    async ({ crop_name, nutrient_or_name, language_code, limit }) => {
      try {
        const whereParts: string[] = [];
        const params: SqlParam[] = [];

        if (crop_name && crop_name.trim()) {
          const cropTerms = expandSearchTerms(crop_name);
          const cropLike = buildOrLikeClause(
            ['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'f.fertilizer_name', 'f.notes'],
            cropTerms
          );
          whereParts.push(cropLike.clause);
          params.push(...cropLike.params);
        }

        if (nutrient_or_name && nutrient_or_name.trim()) {
          const nutTerms = expandSearchTerms(nutrient_or_name);
          const nutLike = buildOrLikeClause(
            [
              'f.fertilizer_name',
              'f.fertilizer_type',
              'f.primary_nutrients',
              'f.application_stage',
              'f.application_method',
              'f.notes',
            ],
            nutTerms
          );
          whereParts.push(nutLike.clause);
          params.push(...nutLike.params);
        }

        if (language_code) {
          whereParts.push('f.language_code = ?');
          params.push(language_code);
        }

        const whereSql = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';
        const sql = `
          SELECT f.id, f.crop_id, c.crop_name, c.local_name_hi, c.local_name_mr,
                 f.fertilizer_name, f.fertilizer_type, f.primary_nutrients,
                 f.application_stage, f.application_method, f.safety_notes, f.notes,
                 f.language_code, f.verification_status, f.created_at
          FROM fertilizers f
          LEFT JOIN crops c ON f.crop_id = c.id
          ${whereSql}
          ORDER BY f.id ASC
          LIMIT ?
        `;
        params.push(limit);

        const rows = await executeReadQuery<RowDataPacket[]>(sql, params);
        return jsonToolResult({
          success: true,
          tool: 'search_fertilizer_information',
          filters: { crop_name, nutrient_or_name, language_code },
          count: rows.length,
          records: rows,
        });
      } catch (err) {
        return errorToolResult('search_fertilizer_information', err);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. search_weather_guidance
  // --------------------------------------------------------------------------
  server.tool(
    'search_weather_guidance',
    'Search weather-related farming advisories (heavy rain, high humidity, heatwave, drought, cold wave) by crop or condition.',
    {
      crop_name: z.string().max(120).optional(),
      condition: z.string().max(120).optional().describe('Weather condition such as rain, humidity, heatwave, cold, drought.'),
      language_code: LanguageEnum.optional(),
      limit: z.number().int().min(1).max(25).default(10),
    },
    { readOnlyHint: true },
    async ({ crop_name, condition, language_code, limit }) => {
      try {
        const whereParts: string[] = [];
        const params: SqlParam[] = [];

        if (crop_name && crop_name.trim()) {
          const cropTerms = expandSearchTerms(crop_name);
          const cropLike = buildOrLikeClause(
            ['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'w.title', 'w.advisory'],
            cropTerms
          );
          whereParts.push(cropLike.clause);
          params.push(...cropLike.params);
        }

        if (condition && condition.trim()) {
          const condTerms = expandSearchTerms(condition);
          const condLike = buildOrLikeClause(
            ['w.condition_type', 'w.title', 'w.advisory', 'w.precautions', 'w.season'],
            condTerms
          );
          whereParts.push(condLike.clause);
          params.push(...condLike.params);
        }

        if (language_code) {
          whereParts.push('w.language_code = ?');
          params.push(language_code);
        }

        const whereSql = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';
        const sql = `
          SELECT w.id, w.crop_id, c.crop_name, w.condition_type, w.title,
                 w.advisory, w.precautions, w.season, w.language_code,
                 w.verification_status, w.created_at
          FROM weather_guidance w
          LEFT JOIN crops c ON w.crop_id = c.id
          ${whereSql}
          ORDER BY w.id ASC
          LIMIT ?
        `;
        params.push(limit);

        const rows = await executeReadQuery<RowDataPacket[]>(sql, params);
        return jsonToolResult({
          success: true,
          tool: 'search_weather_guidance',
          filters: { crop_name, condition, language_code },
          count: rows.length,
          records: rows,
        });
      } catch (err) {
        return errorToolResult('search_weather_guidance', err);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 5. get_farming_recommendations
  // --------------------------------------------------------------------------
  server.tool(
    'get_farming_recommendations',
    'Retrieve stored structured farming recommendations for a specific crop or problem description.',
    {
      crop_name: z.string().max(120).optional(),
      problem: z.string().max(220).optional(),
      category: z
        .enum(['disease', 'pest', 'nutrient', 'irrigation', 'weather', 'soil', 'general'])
        .optional(),
      language_code: LanguageEnum.optional(),
      limit: z.number().int().min(1).max(25).default(10),
    },
    { readOnlyHint: true },
    async ({ crop_name, problem, category, language_code, limit }) => {
      try {
        const whereParts: string[] = [];
        const params: SqlParam[] = [];

        if (crop_name && crop_name.trim()) {
          const cropTerms = expandSearchTerms(crop_name);
          const cropLike = buildOrLikeClause(
            ['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'r.problem_summary', 'r.recommendation_title'],
            cropTerms
          );
          whereParts.push(cropLike.clause);
          params.push(...cropLike.params);
        }

        if (problem && problem.trim()) {
          const probTerms = expandSearchTerms(problem);
          const probLike = buildOrLikeClause(
            ['r.problem_summary', 'r.recommendation_title', 'r.recommendation_text'],
            probTerms
          );
          whereParts.push(probLike.clause);
          params.push(...probLike.params);
        }

        if (category) {
          whereParts.push('r.category = ?');
          params.push(category);
        }

        if (language_code) {
          whereParts.push('r.language_code = ?');
          params.push(language_code);
        }

        const whereSql = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';
        const sql = `
          SELECT r.id, r.crop_id, c.crop_name, r.disease_id, d.disease_name,
                 r.pest_id, p.pest_name, r.problem_summary, r.recommendation_title,
                 r.recommendation_text, r.category, r.confidence_note,
                 r.expert_consultation_required, r.language_code,
                 r.verification_status, r.created_at
          FROM farming_recommendations r
          LEFT JOIN crops c ON r.crop_id = c.id
          LEFT JOIN crop_diseases d ON r.disease_id = d.id
          LEFT JOIN pest_information p ON r.pest_id = p.id
          ${whereSql}
          ORDER BY r.id ASC
          LIMIT ?
        `;
        params.push(limit);

        const rows = await executeReadQuery<RowDataPacket[]>(sql, params);
        return jsonToolResult({
          success: true,
          tool: 'get_farming_recommendations',
          count: rows.length,
          records: rows,
        });
      } catch (err) {
        return errorToolResult('get_farming_recommendations', err);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 6. save_farmer_query
  // --------------------------------------------------------------------------
  server.tool(
    'save_farmer_query',
    'Persist a farmer question, detected and response language codes, AI response, and MCP tool trace into MySQL.',
    {
      conversation_id: z.string().min(1).max(64),
      user_question: z.string().min(1).max(4000),
      detected_language: LanguageEnum,
      response_language: LanguageEnum,
      ai_response: z.string().min(1).max(20000),
      tools_used: z.array(z.string()).default([]),
      matched_records_count: z.number().int().min(0).default(0),
      status: z.enum(['answered', 'insufficient_data', 'error', 'api_key_missing']).default('answered'),
      user_id: z.number().int().positive().optional().nullable(),
    },
    { readOnlyHint: false },
    async (args) => {
      try {
        const result = await executeWriteQuery(
          `INSERT INTO farmer_queries (
            user_id, conversation_id, user_question, detected_language,
            response_language, ai_response, tools_used, matched_records_count, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            args.user_id ?? null,
            args.conversation_id,
            args.user_question,
            args.detected_language,
            args.response_language,
            args.ai_response,
            JSON.stringify(args.tools_used),
            args.matched_records_count,
            args.status,
          ]
        );

        return jsonToolResult({
          success: true,
          tool: 'save_farmer_query',
          query_id: result.insertId,
          conversation_id: args.conversation_id,
        });
      } catch (err) {
        return errorToolResult('save_farmer_query', err);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 7. get_farmer_query_history
  // --------------------------------------------------------------------------
  server.tool(
    'get_farmer_query_history',
    'Retrieve previously stored farmer queries with optional filters for conversation, language, status, or search text.',
    {
      conversation_id: z.string().max(64).optional(),
      language: LanguageEnum.optional(),
      search: z.string().max(200).optional(),
      status: z.enum(['answered', 'insufficient_data', 'error', 'api_key_missing']).optional(),
      limit: z.number().int().min(1).max(100).default(30),
    },
    { readOnlyHint: true },
    async ({ conversation_id, language, search, status, limit }) => {
      try {
        const whereParts: string[] = [];
        const params: SqlParam[] = [];

        if (conversation_id) {
          whereParts.push('conversation_id = ?');
          params.push(conversation_id);
        }
        if (language) {
          whereParts.push('(response_language = ? OR detected_language = ?)');
          params.push(language, language);
        }
        if (status) {
          whereParts.push('status = ?');
          params.push(status);
        }
        if (search && search.trim()) {
          const pattern = likeParam(search);
          whereParts.push("(user_question LIKE ? ESCAPE '\\\\' OR ai_response LIKE ? ESCAPE '\\\\')");
          params.push(pattern, pattern);
        }

        const whereSql = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';
        const orderSql = conversation_id ? 'ORDER BY created_at ASC, id ASC' : 'ORDER BY created_at DESC, id DESC';

        const sql = `
          SELECT id, user_id, conversation_id, user_question, detected_language,
                 response_language, ai_response, tools_used, matched_records_count,
                 status, created_at
          FROM farmer_queries
          ${whereSql}
          ${orderSql}
          LIMIT ?
        `;
        params.push(limit);

        const rows = await executeReadQuery<RowDataPacket[]>(sql, params);
        return jsonToolResult({
          success: true,
          tool: 'get_farmer_query_history',
          count: rows.length,
          records: rows,
        });
      } catch (err) {
        return errorToolResult('get_farmer_query_history', err);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 8. add_farming_knowledge
  // --------------------------------------------------------------------------
  server.tool(
    'add_farming_knowledge',
    'Insert a validated new farming knowledge record into crops, crop_diseases, fertilizers, pest_information, weather_guidance, or farming_recommendations.',
    {
      category: KnowledgeCategoryEnum,
      data: z.record(z.unknown()).describe('Validated fields matching the chosen category table schema.'),
    },
    { readOnlyHint: false },
    async ({ category, data }) => {
      try {
        let insertId = 0;

        if (category === 'crop') {
          const parsed = CropPayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `INSERT INTO crops (
              crop_name, local_name_hi, local_name_mr, scientific_name, season,
              soil_type, water_requirement, growing_duration_days, description,
              language_code, verification_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              parsed.crop_name,
              parsed.local_name_hi ?? null,
              parsed.local_name_mr ?? null,
              parsed.scientific_name ?? null,
              parsed.season,
              parsed.soil_type ?? null,
              parsed.water_requirement ?? null,
              parsed.growing_duration_days ?? null,
              parsed.description,
              parsed.language_code,
              parsed.verification_status,
            ]
          );
          insertId = result.insertId;
        } else if (category === 'disease') {
          const parsed = DiseasePayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `INSERT INTO crop_diseases (
              crop_id, disease_name, disease_type, symptoms, causes, prevention,
              treatment_guidance, severity, expert_verification_required,
              language_code, verification_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              parsed.crop_id ?? null,
              parsed.disease_name,
              parsed.disease_type,
              parsed.symptoms,
              parsed.causes ?? null,
              parsed.prevention ?? null,
              parsed.treatment_guidance,
              parsed.severity,
              parsed.expert_verification_required ? 1 : 0,
              parsed.language_code,
              parsed.verification_status,
            ]
          );
          insertId = result.insertId;
        } else if (category === 'fertilizer') {
          const parsed = FertilizerPayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `INSERT INTO fertilizers (
              crop_id, fertilizer_name, fertilizer_type, primary_nutrients,
              application_stage, application_method, safety_notes, notes,
              language_code, verification_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              parsed.crop_id ?? null,
              parsed.fertilizer_name,
              parsed.fertilizer_type,
              parsed.primary_nutrients,
              parsed.application_stage ?? null,
              parsed.application_method ?? null,
              parsed.safety_notes ?? null,
              parsed.notes ?? null,
              parsed.language_code,
              parsed.verification_status,
            ]
          );
          insertId = result.insertId;
        } else if (category === 'pest') {
          const parsed = PestPayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `INSERT INTO pest_information (
              crop_id, pest_name, symptoms, identification_notes, cultural_control,
              biological_control, monitoring_advice, safety_warning,
              language_code, verification_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              parsed.crop_id ?? null,
              parsed.pest_name,
              parsed.symptoms,
              parsed.identification_notes ?? null,
              parsed.cultural_control ?? null,
              parsed.biological_control ?? null,
              parsed.monitoring_advice ?? null,
              parsed.safety_warning ?? null,
              parsed.language_code,
              parsed.verification_status,
            ]
          );
          insertId = result.insertId;
        } else if (category === 'weather') {
          const parsed = WeatherPayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `INSERT INTO weather_guidance (
              crop_id, condition_type, title, advisory, precautions, season,
              language_code, verification_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              parsed.crop_id ?? null,
              parsed.condition_type,
              parsed.title,
              parsed.advisory,
              parsed.precautions ?? null,
              parsed.season ?? null,
              parsed.language_code,
              parsed.verification_status,
            ]
          );
          insertId = result.insertId;
        } else {
          const parsed = RecommendationPayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `INSERT INTO farming_recommendations (
              crop_id, disease_id, pest_id, problem_summary, recommendation_title,
              recommendation_text, category, confidence_note,
              expert_consultation_required, language_code, verification_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              parsed.crop_id ?? null,
              parsed.disease_id ?? null,
              parsed.pest_id ?? null,
              parsed.problem_summary,
              parsed.recommendation_title,
              parsed.recommendation_text,
              parsed.category,
              parsed.confidence_note ?? null,
              parsed.expert_consultation_required ? 1 : 0,
              parsed.language_code,
              parsed.verification_status,
            ]
          );
          insertId = result.insertId;
        }

        return jsonToolResult({
          success: true,
          tool: 'add_farming_knowledge',
          category,
          id: insertId,
        });
      } catch (err) {
        return errorToolResult('add_farming_knowledge', err);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 9. generate_database_report
  // --------------------------------------------------------------------------
  server.tool(
    'generate_database_report',
    'Retrieve real database statistics and structured records from MySQL for reports (diseases by crop, fertilizer summary, common problems, stored queries, queries by language, pests, weather, or overview).',
    {
      report_type: z.enum([
        'crop_diseases',
        'common_problems',
        'fertilizer_summary',
        'stored_queries',
        'queries_by_language',
        'pest_summary',
        'weather_summary',
        'crop_overview',
        'full_summary',
      ]),
      crop_name: z.string().max(120).optional().describe('Optional crop filter such as Onion, Wheat, Soybean, Tomato, Cotton.'),
      language_code: LanguageEnum.optional(),
      limit: z.number().int().min(1).max(200).default(100),
    },
    { readOnlyHint: true },
    async ({ report_type, crop_name, language_code, limit }) => {
      try {
        const [totalsRows] = await Promise.all([
          executeReadQuery<RowDataPacket[]>(`
            SELECT
              (SELECT COUNT(*) FROM crops) AS total_crops,
              (SELECT COUNT(*) FROM crop_diseases) AS total_diseases,
              (SELECT COUNT(*) FROM fertilizers) AS total_fertilizers,
              (SELECT COUNT(*) FROM pest_information) AS total_pests,
              (SELECT COUNT(*) FROM weather_guidance) AS total_weather,
              (SELECT COUNT(*) FROM farming_recommendations) AS total_recommendations,
              (SELECT COUNT(*) FROM farmer_queries) AS total_queries
          `),
        ]);

        const totals = totalsRows[0] ?? {};
        let records: RowDataPacket[] = [];
        let breakdown: RowDataPacket[] = [];
        let title = 'Database Report';

        const cropTerms = crop_name ? expandSearchTerms(crop_name) : [];

        if (report_type === 'crop_diseases') {
          title = crop_name ? `Crop Diseases Report: ${crop_name}` : 'All Crop Diseases Report';
          const whereParts: string[] = [];
          const params: SqlParam[] = [];
          if (cropTerms.length > 0) {
            const cLike = buildOrLikeClause(
              ['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'd.disease_name'],
              cropTerms
            );
            whereParts.push(cLike.clause);
            params.push(...cLike.params);
          }
          if (language_code) {
            whereParts.push('d.language_code = ?');
            params.push(language_code);
          }
          const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
          records = await executeReadQuery<RowDataPacket[]>(
            `SELECT d.id, COALESCE(c.crop_name, 'General') AS crop_name, d.disease_name,
                    d.disease_type, d.severity, d.symptoms, d.prevention,
                    d.treatment_guidance, d.language_code, d.verification_status
             FROM crop_diseases d
             LEFT JOIN crops c ON d.crop_id = c.id
             ${whereSql}
             ORDER BY FIELD(d.severity, 'high', 'medium', 'low'), d.id ASC
             LIMIT ?`,
            [...params, limit]
          );
          breakdown = await executeReadQuery<RowDataPacket[]>(
            `SELECT d.severity AS label, COUNT(*) AS count
             FROM crop_diseases d
             LEFT JOIN crops c ON d.crop_id = c.id
             ${whereSql}
             GROUP BY d.severity
             ORDER BY count DESC`,
            params
          );
        } else if (report_type === 'fertilizer_summary') {
          title = crop_name ? `Fertilizer Summary: ${crop_name}` : 'Fertilizer Knowledge Summary';
          const whereParts: string[] = [];
          const params: SqlParam[] = [];
          if (cropTerms.length > 0) {
            const cLike = buildOrLikeClause(
              ['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'f.fertilizer_name'],
              cropTerms
            );
            whereParts.push(cLike.clause);
            params.push(...cLike.params);
          }
          if (language_code) {
            whereParts.push('f.language_code = ?');
            params.push(language_code);
          }
          const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
          records = await executeReadQuery<RowDataPacket[]>(
            `SELECT f.id, COALESCE(c.crop_name, 'General') AS crop_name, f.fertilizer_name,
                    f.fertilizer_type, f.primary_nutrients, f.application_stage,
                    f.safety_notes, f.language_code, f.verification_status
             FROM fertilizers f
             LEFT JOIN crops c ON f.crop_id = c.id
             ${whereSql}
             ORDER BY f.fertilizer_type, f.id ASC
             LIMIT ?`,
            [...params, limit]
          );
          breakdown = await executeReadQuery<RowDataPacket[]>(
            `SELECT f.fertilizer_type AS label, COUNT(*) AS count
             FROM fertilizers f
             LEFT JOIN crops c ON f.crop_id = c.id
             ${whereSql}
             GROUP BY f.fertilizer_type
             ORDER BY count DESC`,
            params
          );
        } else if (report_type === 'stored_queries') {
          title = 'Stored Farmer Queries Report';
          const whereSql = language_code ? 'WHERE response_language = ?' : '';
          const params: SqlParam[] = language_code ? [language_code, limit] : [limit];
          records = await executeReadQuery<RowDataPacket[]>(
            `SELECT id, conversation_id, user_question, detected_language, response_language,
                    matched_records_count, status, created_at
             FROM farmer_queries
             ${whereSql}
             ORDER BY created_at DESC
             LIMIT ?`,
            params
          );
          breakdown = await executeReadQuery<RowDataPacket[]>(
            `SELECT status AS label, COUNT(*) AS count
             FROM farmer_queries
             ${language_code ? 'WHERE response_language = ?' : ''}
             GROUP BY status
             ORDER BY count DESC`,
            language_code ? [language_code] : []
          );
        } else if (report_type === 'queries_by_language') {
          title = 'Farmer Queries by Language Report';
          breakdown = await executeReadQuery<RowDataPacket[]>(
            `SELECT response_language AS label, COUNT(*) AS count
             FROM farmer_queries
             GROUP BY response_language
             ORDER BY count DESC`
          );
          records = await executeReadQuery<RowDataPacket[]>(
            `SELECT response_language, detected_language, status,
                    COUNT(*) AS query_count,
                    MAX(created_at) AS latest_query_at
             FROM farmer_queries
             GROUP BY response_language, detected_language, status
             ORDER BY query_count DESC`
          );
        } else if (report_type === 'common_problems') {
          title = 'Most Common Documented Farming Problems';
          breakdown = await executeReadQuery<RowDataPacket[]>(
            `SELECT category AS label, COUNT(*) AS count
             FROM (
               SELECT disease_type AS category FROM crop_diseases
               UNION ALL
               SELECT category FROM farming_recommendations
             ) combined
             GROUP BY category
             ORDER BY count DESC`
          );
          records = await executeReadQuery<RowDataPacket[]>(
            `SELECT COALESCE(c.crop_name, 'General') AS crop_name,
                    d.disease_name AS problem_name,
                    d.disease_type AS category,
                    d.severity,
                    d.language_code,
                    d.symptoms
             FROM crop_diseases d
             LEFT JOIN crops c ON d.crop_id = c.id
             ORDER BY FIELD(d.severity, 'high', 'medium', 'low'), d.id ASC
             LIMIT ?`,
            [limit]
          );
        } else if (report_type === 'pest_summary') {
          title = crop_name ? `Pest Summary: ${crop_name}` : 'Crop Pest Information Summary';
          const whereParts: string[] = [];
          const params: SqlParam[] = [];
          if (cropTerms.length > 0) {
            const cLike = buildOrLikeClause(['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'p.pest_name'], cropTerms);
            whereParts.push(cLike.clause);
            params.push(...cLike.params);
          }
          const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
          records = await executeReadQuery<RowDataPacket[]>(
            `SELECT p.id, COALESCE(c.crop_name, 'General') AS crop_name, p.pest_name,
                    p.symptoms, p.cultural_control, p.biological_control, p.language_code
             FROM pest_information p
             LEFT JOIN crops c ON p.crop_id = c.id
             ${whereSql}
             ORDER BY p.id ASC
             LIMIT ?`,
            [...params, limit]
          );
          breakdown = await executeReadQuery<RowDataPacket[]>(
            `SELECT COALESCE(c.crop_name, 'General') AS label, COUNT(*) AS count
             FROM pest_information p
             LEFT JOIN crops c ON p.crop_id = c.id
             ${whereSql}
             GROUP BY COALESCE(c.crop_name, 'General')
             ORDER BY count DESC`,
            params
          );
        } else if (report_type === 'weather_summary') {
          title = crop_name ? `Weather Guidance: ${crop_name}` : 'Weather-Related Farming Guidance';
          records = await executeReadQuery<RowDataPacket[]>(
            `SELECT w.id, COALESCE(c.crop_name, 'General') AS crop_name, w.condition_type,
                    w.title, w.advisory, w.precautions, w.season, w.language_code
             FROM weather_guidance w
             LEFT JOIN crops c ON w.crop_id = c.id
             ORDER BY w.id ASC
             LIMIT ?`,
            [limit]
          );
          breakdown = await executeReadQuery<RowDataPacket[]>(
            `SELECT condition_type AS label, COUNT(*) AS count
             FROM weather_guidance
             GROUP BY condition_type
             ORDER BY count DESC`
          );
        } else if (report_type === 'crop_overview') {
          title = 'Crops Coverage & Knowledge Overview';
          records = await executeReadQuery<RowDataPacket[]>(
            `SELECT c.id, c.crop_name, c.local_name_hi, c.local_name_mr, c.season, c.language_code,
                    (SELECT COUNT(*) FROM crop_diseases d WHERE d.crop_id = c.id) AS disease_count,
                    (SELECT COUNT(*) FROM fertilizers f WHERE f.crop_id = c.id) AS fertilizer_count,
                    (SELECT COUNT(*) FROM pest_information p WHERE p.crop_id = c.id) AS pest_count,
                    (SELECT COUNT(*) FROM farming_recommendations r WHERE r.crop_id = c.id) AS recommendation_count
             FROM crops c
             ORDER BY c.id ASC
             LIMIT ?`,
            [limit]
          );
          breakdown = await executeReadQuery<RowDataPacket[]>(
            `SELECT language_code AS label, COUNT(*) AS count FROM crops GROUP BY language_code`
          );
        } else {
          title = 'KrishiMitra Full Database Summary Report';
          breakdown = await executeReadQuery<RowDataPacket[]>(
            `SELECT 'Crops' AS label, COUNT(*) AS count FROM crops
             UNION ALL SELECT 'Diseases', COUNT(*) FROM crop_diseases
             UNION ALL SELECT 'Fertilizers', COUNT(*) FROM fertilizers
             UNION ALL SELECT 'Pests', COUNT(*) FROM pest_information
             UNION ALL SELECT 'Weather Advisories', COUNT(*) FROM weather_guidance
             UNION ALL SELECT 'Recommendations', COUNT(*) FROM farming_recommendations
             UNION ALL SELECT 'Farmer Queries', COUNT(*) FROM farmer_queries`
          );
          records = await executeReadQuery<RowDataPacket[]>(
            `SELECT c.crop_name, c.season, c.language_code,
                    (SELECT COUNT(*) FROM crop_diseases d WHERE d.crop_id = c.id) AS diseases,
                    (SELECT COUNT(*) FROM fertilizers f WHERE f.crop_id = c.id) AS fertilizers,
                    (SELECT COUNT(*) FROM pest_information p WHERE p.crop_id = c.id) AS pests,
                    (SELECT COUNT(*) FROM weather_guidance w WHERE w.crop_id = c.id) AS weather_advisories
             FROM crops c
             ORDER BY c.id ASC
             LIMIT ?`,
            [limit]
          );
        }

        return jsonToolResult({
          success: true,
          tool: 'generate_database_report',
          report_type,
          title,
          generated_at: new Date().toISOString(),
          filters: { crop_name: crop_name ?? null, language_code: language_code ?? null },
          totals,
          breakdown,
          record_count: records.length,
          records,
        });
      } catch (err) {
        return errorToolResult('generate_database_report', err);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 10. search_all_knowledge
  // --------------------------------------------------------------------------
  server.tool(
    'search_all_knowledge',
    'Cross-search across ALL farming knowledge tables (crops, diseases, fertilizers, pests, weather guidance, and recommendations) in one call.',
    {
      query: z.string().min(1).max(200).describe('Natural language keywords, crop name, symptom, or pest name.'),
      limit_per_table: z.number().int().min(1).max(15).default(5),
    },
    { readOnlyHint: true },
    async ({ query, limit_per_table }) => {
      try {
        const terms = expandSearchTerms(query);

        const cClause = buildOrLikeClause(['crop_name', 'local_name_hi', 'local_name_mr', 'description'], terms);
        const dClause = buildOrLikeClause(
          ['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'd.disease_name', 'd.symptoms', 'd.causes'],
          terms
        );
        const fClause = buildOrLikeClause(
          ['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'f.fertilizer_name', 'f.primary_nutrients', 'f.notes'],
          terms
        );
        const pClause = buildOrLikeClause(
          ['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'p.pest_name', 'p.symptoms'],
          terms
        );
        const wClause = buildOrLikeClause(
          ['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'w.title', 'w.advisory', 'w.condition_type'],
          terms
        );
        const rClause = buildOrLikeClause(
          ['c.crop_name', 'c.local_name_hi', 'c.local_name_mr', 'r.problem_summary', 'r.recommendation_title', 'r.recommendation_text'],
          terms
        );

        const [crops, diseases, fertilizers, pests, weather, recommendations] = await Promise.all([
          executeReadQuery<RowDataPacket[]>(
            `SELECT id, crop_name, local_name_hi, local_name_mr, season, description, language_code, verification_status
             FROM crops WHERE ${cClause.clause} LIMIT ?`,
            [...cClause.params, limit_per_table]
          ),
          executeReadQuery<RowDataPacket[]>(
            `SELECT d.id, c.crop_name, d.disease_name, d.disease_type, d.symptoms, d.prevention, d.treatment_guidance, d.severity, d.language_code, d.verification_status
             FROM crop_diseases d LEFT JOIN crops c ON d.crop_id = c.id WHERE ${dClause.clause} LIMIT ?`,
            [...dClause.params, limit_per_table]
          ),
          executeReadQuery<RowDataPacket[]>(
            `SELECT f.id, c.crop_name, f.fertilizer_name, f.fertilizer_type, f.primary_nutrients, f.application_stage, f.safety_notes, f.language_code, f.verification_status
             FROM fertilizers f LEFT JOIN crops c ON f.crop_id = c.id WHERE ${fClause.clause} LIMIT ?`,
            [...fClause.params, limit_per_table]
          ),
          executeReadQuery<RowDataPacket[]>(
            `SELECT p.id, c.crop_name, p.pest_name, p.symptoms, p.cultural_control, p.biological_control, p.safety_warning, p.language_code, p.verification_status
             FROM pest_information p LEFT JOIN crops c ON p.crop_id = c.id WHERE ${pClause.clause} LIMIT ?`,
            [...pClause.params, limit_per_table]
          ),
          executeReadQuery<RowDataPacket[]>(
            `SELECT w.id, c.crop_name, w.condition_type, w.title, w.advisory, w.precautions, w.language_code, w.verification_status
             FROM weather_guidance w LEFT JOIN crops c ON w.crop_id = c.id WHERE ${wClause.clause} LIMIT ?`,
            [...wClause.params, limit_per_table]
          ),
          executeReadQuery<RowDataPacket[]>(
            `SELECT r.id, c.crop_name, r.problem_summary, r.recommendation_title, r.recommendation_text, r.category, r.confidence_note, r.language_code, r.verification_status
             FROM farming_recommendations r LEFT JOIN crops c ON r.crop_id = c.id WHERE ${rClause.clause} LIMIT ?`,
            [...rClause.params, limit_per_table]
          ),
        ]);

        const totalMatches =
          crops.length +
          diseases.length +
          fertilizers.length +
          pests.length +
          weather.length +
          recommendations.length;

        return jsonToolResult({
          success: true,
          tool: 'search_all_knowledge',
          query,
          expanded_terms: terms,
          total_matches: totalMatches,
          results: {
            crops,
            diseases,
            fertilizers,
            pests,
            weather,
            recommendations,
          },
        });
      } catch (err) {
        return errorToolResult('search_all_knowledge', err);
      }
    }
  );

  // --------------------------------------------------------------------------
  // Bonus Controlled MCP Tools for Dashboard Stats & CRUD Management
  // --------------------------------------------------------------------------
  server.tool(
    'get_dashboard_stats',
    'Fetch live MySQL dashboard totals, language distribution, crop coverage, recent farmer queries, and recently added knowledge records.',
    {},
    { readOnlyHint: true },
    async () => {
      try {
        const [totals, langDist, recentQueries, recentKnowledge, cropBreakdown] = await Promise.all([
          executeReadQuery<RowDataPacket[]>(`
            SELECT
              (SELECT COUNT(*) FROM crops) AS total_crops,
              (SELECT COUNT(*) FROM crop_diseases) AS total_diseases,
              (SELECT COUNT(*) FROM fertilizers) AS total_fertilizers,
              (SELECT COUNT(*) FROM pest_information) AS total_pests,
              (SELECT COUNT(*) FROM weather_guidance) AS total_weather,
              (SELECT COUNT(*) FROM farmer_queries) AS total_queries,
              (SELECT COUNT(*) FROM farming_recommendations) AS total_recommendations
          `),
          executeReadQuery<RowDataPacket[]>(`
            SELECT response_language AS language, COUNT(*) AS count
            FROM farmer_queries
            GROUP BY response_language
            ORDER BY count DESC
          `),
          executeReadQuery<RowDataPacket[]>(`
            SELECT id, conversation_id, user_question, detected_language, response_language,
                   status, matched_records_count, tools_used, created_at
            FROM farmer_queries
            ORDER BY created_at DESC, id DESC
            LIMIT 6
          `),
          executeReadQuery<RowDataPacket[]>(`
            SELECT * FROM (
              SELECT id, 'crop' AS category, crop_name AS title, language_code, verification_status, created_at FROM crops
              UNION ALL
              SELECT id, 'disease' AS category, disease_name AS title, language_code, verification_status, created_at FROM crop_diseases
              UNION ALL
              SELECT id, 'fertilizer' AS category, fertilizer_name AS title, language_code, verification_status, created_at FROM fertilizers
              UNION ALL
              SELECT id, 'pest' AS category, pest_name AS title, language_code, verification_status, created_at FROM pest_information
              UNION ALL
              SELECT id, 'weather' AS category, title, language_code, verification_status, created_at FROM weather_guidance
              UNION ALL
              SELECT id, 'recommendation' AS category, recommendation_title AS title, language_code, verification_status, created_at FROM farming_recommendations
            ) all_items
            ORDER BY created_at DESC, id DESC
            LIMIT 8
          `),
          executeReadQuery<RowDataPacket[]>(`
            SELECT c.crop_name,
                   (SELECT COUNT(*) FROM crop_diseases d WHERE d.crop_id = c.id) AS diseases,
                   (SELECT COUNT(*) FROM fertilizers f WHERE f.crop_id = c.id) AS fertilizers,
                   (SELECT COUNT(*) FROM pest_information p WHERE p.crop_id = c.id) AS pests
            FROM crops c
            WHERE c.language_code = 'en'
            ORDER BY c.id ASC
            LIMIT 10
          `),
        ]);

        return jsonToolResult({
          success: true,
          tool: 'get_dashboard_stats',
          totals: totals[0] ?? {
            total_crops: 0,
            total_diseases: 0,
            total_fertilizers: 0,
            total_pests: 0,
            total_weather: 0,
            total_queries: 0,
            total_recommendations: 0,
          },
          queries_by_language: langDist,
          recent_queries: recentQueries,
          recent_knowledge: recentKnowledge,
          crop_breakdown: cropBreakdown,
        });
      } catch (err) {
        return errorToolResult('get_dashboard_stats', err);
      }
    }
  );

  server.tool(
    'update_farming_knowledge',
    'Update an existing validated record in one of the farming knowledge tables by category and ID.',
    {
      category: KnowledgeCategoryEnum,
      id: z.number().int().positive(),
      data: z.record(z.unknown()),
    },
    { readOnlyHint: false },
    async ({ category, id, data }) => {
      try {
        let affectedRows = 0;

        if (category === 'crop') {
          const parsed = CropPayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `UPDATE crops
             SET crop_name=?, local_name_hi=?, local_name_mr=?, scientific_name=?,
                 season=?, soil_type=?, water_requirement=?, growing_duration_days=?,
                 description=?, language_code=?, verification_status=?
             WHERE id=?`,
            [
              parsed.crop_name,
              parsed.local_name_hi ?? null,
              parsed.local_name_mr ?? null,
              parsed.scientific_name ?? null,
              parsed.season,
              parsed.soil_type ?? null,
              parsed.water_requirement ?? null,
              parsed.growing_duration_days ?? null,
              parsed.description,
              parsed.language_code,
              parsed.verification_status,
              id,
            ]
          );
          affectedRows = result.affectedRows;
        } else if (category === 'disease') {
          const parsed = DiseasePayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `UPDATE crop_diseases
             SET crop_id=?, disease_name=?, disease_type=?, symptoms=?, causes=?,
                 prevention=?, treatment_guidance=?, severity=?,
                 expert_verification_required=?, language_code=?, verification_status=?
             WHERE id=?`,
            [
              parsed.crop_id ?? null,
              parsed.disease_name,
              parsed.disease_type,
              parsed.symptoms,
              parsed.causes ?? null,
              parsed.prevention ?? null,
              parsed.treatment_guidance,
              parsed.severity,
              parsed.expert_verification_required ? 1 : 0,
              parsed.language_code,
              parsed.verification_status,
              id,
            ]
          );
          affectedRows = result.affectedRows;
        } else if (category === 'fertilizer') {
          const parsed = FertilizerPayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `UPDATE fertilizers
             SET crop_id=?, fertilizer_name=?, fertilizer_type=?, primary_nutrients=?,
                 application_stage=?, application_method=?, safety_notes=?, notes=?,
                 language_code=?, verification_status=?
             WHERE id=?`,
            [
              parsed.crop_id ?? null,
              parsed.fertilizer_name,
              parsed.fertilizer_type,
              parsed.primary_nutrients,
              parsed.application_stage ?? null,
              parsed.application_method ?? null,
              parsed.safety_notes ?? null,
              parsed.notes ?? null,
              parsed.language_code,
              parsed.verification_status,
              id,
            ]
          );
          affectedRows = result.affectedRows;
        } else if (category === 'pest') {
          const parsed = PestPayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `UPDATE pest_information
             SET crop_id=?, pest_name=?, symptoms=?, identification_notes=?,
                 cultural_control=?, biological_control=?, monitoring_advice=?,
                 safety_warning=?, language_code=?, verification_status=?
             WHERE id=?`,
            [
              parsed.crop_id ?? null,
              parsed.pest_name,
              parsed.symptoms,
              parsed.identification_notes ?? null,
              parsed.cultural_control ?? null,
              parsed.biological_control ?? null,
              parsed.monitoring_advice ?? null,
              parsed.safety_warning ?? null,
              parsed.language_code,
              parsed.verification_status,
              id,
            ]
          );
          affectedRows = result.affectedRows;
        } else if (category === 'weather') {
          const parsed = WeatherPayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `UPDATE weather_guidance
             SET crop_id=?, condition_type=?, title=?, advisory=?, precautions=?,
                 season=?, language_code=?, verification_status=?
             WHERE id=?`,
            [
              parsed.crop_id ?? null,
              parsed.condition_type,
              parsed.title,
              parsed.advisory,
              parsed.precautions ?? null,
              parsed.season ?? null,
              parsed.language_code,
              parsed.verification_status,
              id,
            ]
          );
          affectedRows = result.affectedRows;
        } else {
          const parsed = RecommendationPayloadSchema.parse(data);
          const result = await executeWriteQuery(
            `UPDATE farming_recommendations
             SET crop_id=?, disease_id=?, pest_id=?, problem_summary=?,
                 recommendation_title=?, recommendation_text=?, category=?,
                 confidence_note=?, expert_consultation_required=?,
                 language_code=?, verification_status=?
             WHERE id=?`,
            [
              parsed.crop_id ?? null,
              parsed.disease_id ?? null,
              parsed.pest_id ?? null,
              parsed.problem_summary,
              parsed.recommendation_title,
              parsed.recommendation_text,
              parsed.category,
              parsed.confidence_note ?? null,
              parsed.expert_consultation_required ? 1 : 0,
              parsed.language_code,
              parsed.verification_status,
              id,
            ]
          );
          affectedRows = result.affectedRows;
        }

        if (affectedRows === 0) {
          return errorToolResult('update_farming_knowledge', new Error(`Record ${id} not found in ${category}`));
        }

        return jsonToolResult({
          success: true,
          tool: 'update_farming_knowledge',
          category,
          id,
          affected_rows: affectedRows,
        });
      } catch (err) {
        return errorToolResult('update_farming_knowledge', err);
      }
    }
  );

  server.tool(
    'delete_farming_knowledge',
    'Delete a specific record by validated category and numeric ID from the farming knowledge database.',
    {
      category: KnowledgeCategoryEnum,
      id: z.number().int().positive(),
    },
    { readOnlyHint: false, destructiveHint: true },
    async ({ category, id }) => {
      try {
        const tableMap: Record<z.infer<typeof KnowledgeCategoryEnum>, string> = {
          crop: 'crops',
          disease: 'crop_diseases',
          fertilizer: 'fertilizers',
          pest: 'pest_information',
          weather: 'weather_guidance',
          recommendation: 'farming_recommendations',
        };
        const table = tableMap[category];
        const result = await executeWriteQuery(`DELETE FROM ${table} WHERE id = ?`, [id]);

        if (result.affectedRows === 0) {
          return errorToolResult('delete_farming_knowledge', new Error(`Record ${id} not found in ${category}`));
        }

        return jsonToolResult({
          success: true,
          tool: 'delete_farming_knowledge',
          category,
          id,
          deleted: true,
        });
      } catch (err) {
        return errorToolResult('delete_farming_knowledge', err);
      }
    }
  );
}
