import axios from 'axios';
import {
  ChatResponse,
  ConversationSummary,
  CropRecord,
  DashboardStatsResponse,
  FarmerQueryRecord,
  HealthResponse,
  KnowledgeCategory,
  LanguageCode,
  LanguagePreference,
  ReportResponse,
} from '../types';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetchHealth = async (): Promise<HealthResponse> => {
  const { data } = await api.get<HealthResponse>('/health');
  return data;
};

export const fetchDashboardStats = async (): Promise<DashboardStatsResponse> => {
  const { data } = await api.get<DashboardStatsResponse>('/dashboard/stats');
  return data;
};

export const sendChatMessage = async (payload: {
  message: string;
  language: LanguagePreference;
  conversationId?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<ChatResponse> => {
  // Handle 503 api_key_missing gracefully so UI displays the developer guidance message
  const response = await api.post<ChatResponse>('/chat', payload, {
    validateStatus: (status) => (status >= 200 && status < 300) || status === 503,
  });
  return response.data;
};

export const fetchConversations = async (): Promise<ConversationSummary[]> => {
  const { data } = await api.get<{ success: boolean; conversations: ConversationSummary[] }>(
    '/conversations'
  );
  return data.conversations;
};

export const fetchQueries = async (params?: {
  conversationId?: string;
  language?: LanguageCode;
  status?: string;
  search?: string;
  limit?: number;
}): Promise<FarmerQueryRecord[]> => {
  const { data } = await api.get<{ success: boolean; records: FarmerQueryRecord[] }>('/queries', {
    params,
  });
  return data.records || [];
};

export const generateReport = async (payload: {
  request: string;
  language: LanguageCode;
  useAi?: boolean;
}): Promise<ReportResponse> => {
  const { data } = await api.post<ReportResponse>('/reports/generate', payload);
  return data;
};

export const fetchKnowledge = async (params: {
  category: KnowledgeCategory;
  search?: string;
  language?: LanguageCode;
  cropId?: number;
}): Promise<Array<Record<string, unknown>>> => {
  const { data } = await api.get<{
    success: boolean;
    records: Array<Record<string, unknown>>;
  }>('/knowledge', { params });
  return data.records || [];
};

export const createKnowledgeRecord = async (payload: {
  category: KnowledgeCategory;
  data: Record<string, unknown>;
}) => {
  const { data } = await api.post('/knowledge', payload);
  return data;
};

export const updateKnowledgeRecord = async (
  id: number,
  payload: { category: KnowledgeCategory; data: Record<string, unknown> }
) => {
  const { data } = await api.put(`/knowledge/${id}`, payload);
  return data;
};

export const deleteKnowledgeRecord = async (id: number, category: KnowledgeCategory) => {
  const { data } = await api.delete(`/knowledge/${id}`, { params: { category } });
  return data;
};

export const fetchCrops = async (): Promise<CropRecord[]> => {
  const { data } = await api.get<{ success: boolean; records: CropRecord[] }>('/crops');
  return data.records || [];
};

export function parseToolsUsed(tools: string[] | string | null | undefined): string[] {
  if (!tools) return [];
  if (Array.isArray(tools)) return tools;
  try {
    const parsed = JSON.parse(tools);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function languageBadgeLabel(code: string): string {
  switch (code) {
    case 'hi':
      return 'हिंदी';
    case 'mr':
      return 'मराठी';
    default:
      return 'English';
  }
}

export function formatShortDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
