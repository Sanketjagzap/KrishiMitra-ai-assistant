import OpenAI from 'openai';
import type {
  FunctionTool,
  ResponseInputItem,
  ResponseOutputItem,
  Tool,
} from 'openai/resources/responses/responses.js';
import { randomUUID } from 'crypto';
import { env, isOpenAiConfigured } from '../config/env.js';
import {
  LanguageCode,
  LanguagePreference,
  McpToolSummary,
  StructuredRecommendation,
} from '../types/index.js';
import { languageLabel, resolveResponseLanguage } from './languageService.js';
import { mcpClientService } from './mcpClientService.js';

const READ_ONLY_CHAT_TOOLS = new Set([
  'search_crop_knowledge',
  'search_crop_diseases',
  'search_fertilizer_information',
  'search_weather_guidance',
  'get_farming_recommendations',
  'get_farmer_query_history',
  'generate_database_report',
  'search_all_knowledge',
]);

function getOpenAiClient(): OpenAI {
  return new OpenAI({
    apiKey: env.openAiApiKey,
  });
}

function mcpToolsToOpenAiTools(mcpTools: McpToolSummary[]): FunctionTool[] {
  return mcpTools
    .filter((tool) => READ_ONLY_CHAT_TOOLS.has(tool.name))
    .map((tool) => ({
      type: 'function' as const,
      name: tool.name,
      description: tool.description,
      parameters: normalizeSchemaForOpenAi(tool.inputSchema),
      strict: false,
    }));
}

function normalizeSchemaForOpenAi(schema: Record<string, unknown>): Record<string, unknown> {
  const copy = { ...schema };
  if (!copy.type) {
    copy.type = 'object';
  }
  if (!copy.properties || typeof copy.properties !== 'object') {
    copy.properties = {};
  }
  delete copy.$schema;
  return copy;
}

function extractRecordCount(result: Record<string, unknown> | null | undefined): number {
  if (!result || typeof result !== 'object') return 0;
  if (typeof result.count === 'number') return result.count;
  if (typeof result.total_matches === 'number') return result.total_matches;
  if (typeof result.record_count === 'number') return result.record_count;
  if (Array.isArray(result.records)) return result.records.length;
  return 0;
}

function extractRecommendationsFromToolResult(
  toolName: string,
  result: Record<string, unknown>
): StructuredRecommendation[] {
  const items: StructuredRecommendation[] = [];

  if (toolName === 'get_farming_recommendations' && Array.isArray(result.records)) {
    for (const r of result.records.slice(0, 4)) {
      if (r && typeof r === 'object') {
        const rec = r as Record<string, unknown>;
        items.push({
          title: String(rec.recommendation_title || rec.problem_summary || 'Recommendation'),
          crop: rec.crop_name ? String(rec.crop_name) : null,
          category: rec.category ? String(rec.category) : undefined,
          summary: String(rec.recommendation_text || ''),
          verification_status: rec.verification_status ? String(rec.verification_status) : undefined,
          expert_consultation_required: Boolean(rec.expert_consultation_required),
        });
      }
    }
  } else if (toolName === 'search_crop_diseases' && Array.isArray(result.records)) {
    for (const d of result.records.slice(0, 3)) {
      if (d && typeof d === 'object') {
        const rec = d as Record<string, unknown>;
        items.push({
          title: String(rec.disease_name || 'Disease Guidance'),
          crop: rec.crop_name ? String(rec.crop_name) : null,
          category: 'disease',
          summary: String(rec.treatment_guidance || rec.prevention || rec.symptoms || ''),
          verification_status: rec.verification_status ? String(rec.verification_status) : undefined,
          expert_consultation_required: true,
        });
      }
    }
  } else if (toolName === 'search_all_knowledge' && result.results && typeof result.results === 'object') {
    const grouped = result.results as Record<string, unknown>;
    if (Array.isArray(grouped.recommendations)) {
      for (const r of grouped.recommendations.slice(0, 3)) {
        if (r && typeof r === 'object') {
          const rec = r as Record<string, unknown>;
          items.push({
            title: String(rec.recommendation_title || 'Recommendation'),
            crop: rec.crop_name ? String(rec.crop_name) : null,
            category: rec.category ? String(rec.category) : undefined,
            summary: String(rec.recommendation_text || ''),
            verification_status: rec.verification_status ? String(rec.verification_status) : undefined,
            expert_consultation_required: true,
          });
        }
      }
    }
  }

  return items;
}

function buildSystemInstructions(responseLanguage: LanguageCode): string {
  return [
    'You are KrishiMitra, an empathetic, accurate, multilingual AI agricultural assistant for Indian farmers.',
    `Always respond clearly in ${languageLabel(responseLanguage)}.`,
    'You have access to MCP tools backed by the live MySQL database `krishimitra_db`.',
    'STRICT GROUNDING RULES:',
    '1. ALWAYS call one or more MCP search tools (such as `search_crop_diseases`, `search_crop_knowledge`, `search_fertilizer_information`, `search_weather_guidance`, `get_farming_recommendations`, or `search_all_knowledge`) before answering any farming question.',
    '2. Base every factual recommendation strictly on the records returned by MCP tools. Do NOT fabricate diseases, fertilizers, statistics, or chemical treatments.',
    '3. If the database returns zero or insufficient relevant records, clearly inform the farmer in the target language that the database currently lacks sufficient verified information for this specific question, and advise consulting a local agricultural officer or Krishi Vigyan Kendra (KVK).',
    '4. Records may be stored in English, Hindi, or Marathi. You may read records in any language and explain them clearly in the farmer’s requested language.',
    '5. SAFETY: NEVER prescribe specific chemical pesticide dosages, tank-mix recipes, or unverified chemical concentrations. Always mention that field diagnosis and any chemical/dosage decision must be confirmed by a qualified agricultural expert or KVK.',
    '6. Keep responses well-structured using clean Markdown (short bullet points, numbered diagnostic checklist, clear headings) so farmers can read and act safely.',
    '7. Note when a record is marked as `sample` or `needs_review`.',
  ].join('\n');
}

export interface ChatAgentResult {
  conversationId: string;
  queryId?: number;
  answer: string;
  detectedLanguage: LanguageCode;
  responseLanguage: LanguageCode;
  toolsUsed: string[];
  toolDetails: Array<{ name: string; arguments: Record<string, unknown>; matchedCount: number }>;
  matchedRecordsCount: number;
  insufficientData: boolean;
  recommendations: StructuredRecommendation[];
  status: 'answered' | 'insufficient_data' | 'api_key_missing';
  model?: string;
}

export async function runChatAgent(params: {
  message: string;
  language: LanguagePreference;
  conversationId?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<ChatAgentResult> {
  const conversationId = params.conversationId?.trim() || `conv-${randomUUID().slice(0, 12)}`;
  const { detectedLanguage, responseLanguage } = resolveResponseLanguage(
    params.message,
    params.language
  );

  if (!isOpenAiConfigured()) {
    const missingMsgByLang: Record<LanguageCode, string> = {
      en: 'OpenAI API key is not configured on the backend server. Please ask the developer to set `OPENAI_API_KEY` and `OPENAI_MODEL` in the root `.env` file and restart the server. Dashboard statistics, Knowledge Database CRUD, and non-AI Database Reports continue to work normally.',
      hi: 'बैकएंड सर्वर पर OpenAI API कुंजी (Key) कॉन्फ़िगर नहीं है। कृपया डेवलपर से रूट `.env` फ़ाइल में `OPENAI_API_KEY` और `OPENAI_MODEL` सेट करके सर्वर रीस्टार्ट करने का अनुरोध करें। डैशबोर्ड, नॉलेज डेटाबेस और नॉन-AI डेटाबेस रिपोर्ट सामान्य रूप से काम कर रहे हैं।',
      mr: 'बॅकएंड सर्व्हरवर OpenAI API की कॉन्फिगर केलेली नाही. कृपया डेव्हलपरला रूट `.env` फाईलमध्ये `OPENAI_API_KEY` आणि `OPENAI_MODEL` सेट करून सर्व्हर रीस्टार्ट करण्यास सांगा. डॅशबोर्ड, नॉलेज डेटाबेस आणि नॉन-AI रिपोर्ट सामान्यपणे सुरू आहेत.',
    };
    return {
      conversationId,
      answer: missingMsgByLang[responseLanguage],
      detectedLanguage,
      responseLanguage,
      toolsUsed: [],
      toolDetails: [],
      matchedRecordsCount: 0,
      insufficientData: false,
      recommendations: [],
      status: 'api_key_missing',
    };
  }

  const openai = getOpenAiClient();
  const discoveredTools = await mcpClientService.listTools();

  const tools: Tool[] =
    env.mcpUseRemoteTool && env.mcpServerUrl
      ? [
          {
            type: 'mcp',
            server_label: 'krishimitra',
            server_url: env.mcpServerUrl,
            require_approval: 'never',
          } as Tool,
        ]
      : mcpToolsToOpenAiTools(discoveredTools);

  const inputItems: ResponseInputItem[] = [];
  if (params.history && params.history.length > 0) {
    for (const h of params.history.slice(-6)) {
      inputItems.push({
        role: h.role,
        content: h.content,
      });
    }
  }
  inputItems.push({
    role: 'user',
    content: params.message,
  });

  const toolsUsed = new Set<string>();
  const toolDetails: Array<{ name: string; arguments: Record<string, unknown>; matchedCount: number }> = [];
  const recommendations: StructuredRecommendation[] = [];
  let totalMatchedRecords = 0;

  let response = await openai.responses.create({
    model: env.openAiModel,
    instructions: buildSystemInstructions(responseLanguage),
    input: inputItems,
    tools,
    parallel_tool_calls: true,
  });

  const MAX_TURNS = 6;
  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const outputItems: ResponseOutputItem[] = Array.isArray(response.output)
      ? response.output
      : [];

    // Track remote MCP calls if remote MCP tool mode is enabled
    for (const item of outputItems) {
      if (item.type === 'mcp_call' && 'name' in item && item.name) {
        toolsUsed.add(String(item.name));
      }
    }

    const functionCalls = outputItems.filter(
      (item): item is Extract<ResponseOutputItem, { type: 'function_call' }> =>
        item.type === 'function_call'
    );

    if (functionCalls.length === 0) {
      break;
    }

    const toolOutputs: ResponseInputItem[] = [];

    for (const call of functionCalls) {
      let parsedArgs: Record<string, unknown> = {};
      try {
        parsedArgs = call.arguments ? JSON.parse(call.arguments) : {};
      } catch {
        parsedArgs = {};
      }

      toolsUsed.add(call.name);
      try {
        const mcpResult = await mcpClientService.callTool<Record<string, unknown>>(
          call.name,
          parsedArgs
        );
        const matched = extractRecordCount(mcpResult);
        totalMatchedRecords += matched;
        toolDetails.push({
          name: call.name,
          arguments: parsedArgs,
          matchedCount: matched,
        });

        const recs = extractRecommendationsFromToolResult(call.name, mcpResult);
        for (const rec of recs) {
          if (!recommendations.some((existing) => existing.title === rec.title)) {
            recommendations.push(rec);
          }
        }

        toolOutputs.push({
          type: 'function_call_output',
          call_id: call.call_id,
          output: JSON.stringify(mcpResult),
        });
      } catch (err) {
        const errMessage = err instanceof Error ? err.message : 'MCP tool execution failed';
        toolDetails.push({
          name: call.name,
          arguments: parsedArgs,
          matchedCount: 0,
        });
        toolOutputs.push({
          type: 'function_call_output',
          call_id: call.call_id,
          output: JSON.stringify({ success: false, error: errMessage }),
        });
      }
    }

    response = await openai.responses.create({
      model: env.openAiModel,
      instructions: buildSystemInstructions(responseLanguage),
      previous_response_id: response.id,
      input: toolOutputs,
      tools,
      parallel_tool_calls: true,
    });
  }

  const finalAnswer = (response.output_text || '').trim() ||
    'I could not generate a response from the retrieved database records. Please rephrase your question or consult a local agricultural expert.';

  const insufficientData = toolsUsed.size > 0 && totalMatchedRecords === 0;
  const status: 'answered' | 'insufficient_data' = insufficientData ? 'insufficient_data' : 'answered';
  const toolsUsedList = Array.from(toolsUsed);

  let savedQueryId: number | undefined;
  try {
    const saved = await mcpClientService.callTool<{ query_id?: number }>('save_farmer_query', {
      conversation_id: conversationId,
      user_question: params.message,
      detected_language: detectedLanguage,
      response_language: responseLanguage,
      ai_response: finalAnswer,
      tools_used: toolsUsedList,
      matched_records_count: totalMatchedRecords,
      status,
    });
    savedQueryId = saved?.query_id;
  } catch (err) {
    console.error('[Chat Agent] Failed to persist query via MCP save_farmer_query:', err);
  }

  return {
    conversationId,
    queryId: savedQueryId,
    answer: finalAnswer,
    detectedLanguage,
    responseLanguage,
    toolsUsed: toolsUsedList,
    toolDetails,
    matchedRecordsCount: totalMatchedRecords,
    insufficientData,
    recommendations: recommendations.slice(0, 4),
    status,
    model: env.openAiModel,
  };
}

// ============================================================================
// Structured Report Generation (Works with OR without OpenAI API Key!)
// ============================================================================
export type ReportType =
  | 'crop_diseases'
  | 'common_problems'
  | 'fertilizer_summary'
  | 'stored_queries'
  | 'queries_by_language'
  | 'pest_summary'
  | 'weather_summary'
  | 'crop_overview'
  | 'full_summary';

function detectCropFromText(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (lower.includes('onion') || lower.includes('प्याज') || lower.includes('कांदा')) return 'Onion';
  if (lower.includes('wheat') || lower.includes('गेहूं') || lower.includes('गेहूँ') || lower.includes('गहू')) return 'Wheat';
  if (lower.includes('soybean') || lower.includes('soya') || lower.includes('सोयाबीन')) return 'Soybean';
  if (lower.includes('tomato') || lower.includes('टमाटर') || lower.includes('टोमॅटो')) return 'Tomato';
  if (lower.includes('cotton') || lower.includes('कपास') || lower.includes('कापूस')) return 'Cotton';
  if (lower.includes('rice') || lower.includes('paddy') || lower.includes('धान') || lower.includes('चावल') || lower.includes('भात')) return 'Rice';
  if (lower.includes('sugarcane') || lower.includes('गन्ना') || lower.includes('ऊस')) return 'Sugarcane';
  if (lower.includes('potato') || lower.includes('आलू') || lower.includes('बटाटा')) return 'Potato';
  if (lower.includes('maize') || lower.includes('corn') || lower.includes('मक्का') || lower.includes('मका')) return 'Maize';
  if (lower.includes('grape') || lower.includes('अंगूर') || lower.includes('द्राक्ष')) return 'Grapes';
  if (lower.includes('groundnut') || lower.includes('peanut') || lower.includes('मूंगफली') || lower.includes('भुईमूग')) return 'Groundnut';
  if (lower.includes('chickpea') || lower.includes('gram') || lower.includes('चना') || lower.includes('हरभरा')) return 'Chickpea';
  if (lower.includes('banana') || lower.includes('केला') || lower.includes('केळी')) return 'Banana';
  return undefined;
}

export function inferReportParams(requestText: string): {
  report_type: ReportType;
  crop_name?: string;
} {
  const lower = requestText.toLowerCase();
  const crop_name = detectCropFromText(requestText);

  if (lower.includes('language') || lower.includes('भाषा')) {
    return { report_type: 'queries_by_language' };
  }
  if (lower.includes('quer') || lower.includes('history') || lower.includes('प्रश्न') || lower.includes('सवाल')) {
    return { report_type: 'stored_queries' };
  }
  if (lower.includes('fertil') || lower.includes('nutrient') || lower.includes('खाद') || lower.includes('खत')) {
    return { report_type: 'fertilizer_summary', crop_name };
  }
  if (lower.includes('common') && (lower.includes('problem') || lower.includes('issue') || lower.includes('समस्या'))) {
    return { report_type: 'common_problems' };
  }
  if (lower.includes('disease') || lower.includes('blight') || lower.includes('rust') || lower.includes('रोग')) {
    return { report_type: 'crop_diseases', crop_name };
  }
  if (lower.includes('pest') || lower.includes('thrips') || lower.includes('insect') || lower.includes('कीट') || lower.includes('कीटक')) {
    return { report_type: 'pest_summary', crop_name };
  }
  if (lower.includes('weather') || lower.includes('rain') || lower.includes('drought') || lower.includes('मौसम') || lower.includes('हवामान')) {
    return { report_type: 'weather_summary', crop_name };
  }
  if (lower.includes('crop') && (lower.includes('overview') || lower.includes('summary') || lower.includes('list'))) {
    return { report_type: 'crop_overview' };
  }
  if (crop_name) {
    return { report_type: 'crop_diseases', crop_name };
  }
  return { report_type: 'full_summary' };
}

export async function generateStructuredReport(params: {
  request: string;
  language?: LanguageCode;
  useAi?: boolean;
  reportType?: ReportType;
  cropName?: string;
}): Promise<Record<string, unknown>> {
  const inferred = inferReportParams(params.request);
  const reportType = params.reportType || inferred.report_type;
  const cropName = params.cropName || inferred.crop_name;
  const targetLanguage = params.language || 'en';

  const dbReport = await mcpClientService.callTool<Record<string, unknown>>(
    'generate_database_report',
    {
      report_type: reportType,
      crop_name: cropName,
      limit: 150,
    }
  );

  const shouldUseAi = params.useAi !== false && isOpenAiConfigured();
  let aiSummary: string | null = null;
  let mode: 'ai_mcp' | 'database_mcp' = 'database_mcp';

  if (shouldUseAi) {
    try {
      const openai = getOpenAiClient();
      const aiResponse = await openai.responses.create({
        model: env.openAiModel,
        instructions: [
          `You are KrishiMitra's agricultural data analyst. Write a concise, accurate Markdown executive summary in ${languageLabel(targetLanguage)}.`,
          'Use ONLY the exact numbers and records provided in the JSON report payload below. Do NOT invent any statistics or dosages.',
          'Highlight key patterns, notable gaps (e.g. crops needing more verified records), and remind users that sample records require expert verification.',
        ].join('\n'),
        input: `User report request: ${params.request}\n\nVerified MySQL report data:\n${JSON.stringify(dbReport).slice(0, 14000)}`,
      });
      aiSummary = (aiResponse.output_text || '').trim() || null;
      mode = aiSummary ? 'ai_mcp' : 'database_mcp';
    } catch (err) {
      console.error('[Report Generator] AI summary failed, returning verified MCP report:', err);
      aiSummary = null;
      mode = 'database_mcp';
    }
  }

  return {
    ...dbReport,
    request: params.request,
    mode,
    ai_configured: isOpenAiConfigured(),
    ai_summary: aiSummary,
    note:
      mode === 'database_mcp' && !isOpenAiConfigured()
        ? 'Generated directly from live MySQL records via MCP (OPENAI_API_KEY not configured, so AI narrative summary is skipped).'
        : mode === 'database_mcp'
          ? 'Generated directly from live MySQL records via MCP.'
          : 'Structured records retrieved from MySQL via MCP with AI narrative summary generated via OpenAI Responses API.',
  };
}
