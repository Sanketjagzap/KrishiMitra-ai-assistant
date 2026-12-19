export type LanguageCode = 'en' | 'hi' | 'mr';
export type LanguagePreference = 'auto' | LanguageCode;

export type NavSection =
  | 'dashboard'
  | 'assistant'
  | 'reports'
  | 'knowledge'
  | 'history'
  | 'settings';

export type KnowledgeCategory =
  | 'crop'
  | 'disease'
  | 'fertilizer'
  | 'pest'
  | 'weather'
  | 'recommendation';

export interface McpToolSummary {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  timestamp: string;
  database: {
    connected: boolean;
    database: string;
    host: string;
    error?: string;
  };
  mcp: {
    connected: boolean;
    transport: 'stdio' | 'http';
    endpoint: string;
    toolCount: number;
    tools: McpToolSummary[];
    error?: string;
  };
  ai: {
    configured: boolean;
    model: string | null;
    api: string;
  };
}

export interface DashboardStatsResponse {
  success: boolean;
  totals: {
    total_crops: number;
    total_diseases: number;
    total_fertilizers: number;
    total_pests: number;
    total_weather: number;
    total_queries: number;
    total_recommendations: number;
  };
  queries_by_language: Array<{ language: LanguageCode; count: number }>;
  recent_queries: FarmerQueryRecord[];
  recent_knowledge: Array<{
    id: number;
    category: KnowledgeCategory;
    title: string;
    language_code: LanguageCode;
    verification_status: string;
    created_at: string;
  }>;
  crop_breakdown: Array<{
    crop_name: string;
    diseases: number;
    fertilizers: number;
    pests: number;
  }>;
}

export interface FarmerQueryRecord {
  id: number;
  user_id?: number | null;
  conversation_id: string;
  user_question: string;
  detected_language: LanguageCode;
  response_language: LanguageCode;
  ai_response: string;
  tools_used: string[] | string | null;
  matched_records_count: number;
  status: 'answered' | 'insufficient_data' | 'error' | 'api_key_missing';
  created_at: string;
}

export interface ConversationSummary {
  conversation_id: string;
  message_count: number;
  started_at: string;
  last_message_at: string;
  title: string;
  language: LanguageCode;
}

export interface StructuredRecommendation {
  title: string;
  crop?: string | null;
  category?: string;
  summary: string;
  verification_status?: string;
  expert_consultation_required?: boolean;
}

export interface ChatResponse {
  success: boolean;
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

export interface ReportResponse {
  success: boolean;
  report_type: string;
  title: string;
  request: string;
  generated_at: string;
  mode: 'ai_mcp' | 'database_mcp';
  ai_configured: boolean;
  ai_summary: string | null;
  note: string;
  filters: { crop_name: string | null; language_code: string | null };
  totals: Record<string, number>;
  breakdown: Array<{ label: string; count: number }>;
  record_count: number;
  records: Array<Record<string, unknown>>;
}

export interface CropRecord {
  id: number;
  crop_name: string;
  local_name_hi?: string | null;
  local_name_mr?: string | null;
  scientific_name?: string | null;
  season: string;
  soil_type?: string | null;
  water_requirement?: string | null;
  growing_duration_days?: string | null;
  description: string;
  language_code: LanguageCode;
  verification_status: 'verified' | 'needs_review' | 'sample';
  created_at?: string;
}
