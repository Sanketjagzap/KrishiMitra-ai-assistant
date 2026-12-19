export type LanguageCode = 'en' | 'hi' | 'mr';
export type LanguagePreference = 'auto' | LanguageCode;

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

export interface McpStatus {
  connected: boolean;
  transport: 'stdio' | 'http';
  endpoint: string;
  toolCount: number;
  tools: McpToolSummary[];
  error?: string;
}

export interface StructuredRecommendation {
  title: string;
  crop?: string | null;
  category?: string;
  summary: string;
  verification_status?: string;
  expert_consultation_required?: boolean;
}
