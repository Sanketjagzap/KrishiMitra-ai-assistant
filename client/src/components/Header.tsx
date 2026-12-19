import React from 'react';
import {
  Cpu,
  Database,
  Menu,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { HealthResponse, LanguagePreference, NavSection } from '../types';
import { GoogleTranslateMenu } from './GoogleTranslateMenu';

interface HeaderProps {
  activeSection: NavSection;
  language: LanguagePreference;
  onLanguageChange: (lang: LanguagePreference) => void;
  translateUi: boolean;
  onToggleTranslateUi: (enabled: boolean) => void;
  health: HealthResponse | null;
  healthError: string | null;
  onRefreshHealth: () => void;
  onOpenMobileMenu: () => void;
}

const SECTION_TITLES: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Real-time overview of crops, knowledge base, and farmer inquiries',
  },
  assistant: {
    title: 'AI Assistant',
    subtitle: 'Multilingual agent grounded in MySQL via Model Context Protocol (MCP)',
  },
  reports: {
    title: 'Database Reports',
    subtitle: 'Natural language reporting backed by live MySQL statistics',
  },
  knowledge: {
    title: 'Knowledge DB',
    subtitle: 'Manage verified & sample farming records across 6 categories',
  },
  history: {
    title: 'Query History',
    subtitle: 'Browse saved multilingual questions, AI answers, and MCP tool traces',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Inspect MCP tools, MySQL connectivity, and OpenAI configuration',
  },
};

const Pill: React.FC<{
  ok: boolean;
  label: string;
  title?: string;
  icon: React.FC<{ className?: string }>;
}> = ({ ok, label, title, icon: Icon }) => (
  <div
    title={title}
    className={`hidden xl:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition ${
      ok
        ? 'border-emerald-200/80 bg-emerald-50/90 text-emerald-800'
        : 'border-amber-200/90 bg-amber-50/90 text-amber-800'
    }`}
  >
    <span
      className={`h-1.5 w-1.5 rounded-full ${ok ? 'bg-emerald-500' : 'bg-amber-500'}`}
    />
    <Icon className="h-3 w-3 opacity-80" />
    <span>{label}</span>
  </div>
);

const DotBadge: React.FC<{ ok: boolean; label: string }> = ({ ok, label }) => (
  <span
    title={`${label}: ${ok ? 'Connected' : 'Offline/Missing'}`}
    className={`inline-flex xl:hidden items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
      ok
        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
        : 'border-amber-200 bg-amber-50 text-amber-800'
    }`}
  >
    <span className={`h-1.5 w-1.5 rounded-full ${ok ? 'bg-emerald-500' : 'bg-amber-500'}`} />
    {label}
  </span>
);

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  language,
  onLanguageChange,
  translateUi,
  onToggleTranslateUi,
  health,
  healthError,
  onRefreshHealth,
  onOpenMobileMenu,
}) => {
  const meta = SECTION_TITLES[activeSection];
  const dbOk = Boolean(health?.database.connected) && !healthError;
  const mcpOk = Boolean(health?.mcp.connected) && !healthError;
  const aiOk = Boolean(health?.ai.configured) && !healthError;

  return (
    <header className="no-print sticky top-0 z-30 border-b border-emerald-950/10 bg-white/75 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-5 sm:py-3 lg:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="shrink-0 rounded-xl border border-slate-200/80 bg-white/85 p-2 text-slate-600 shadow-sm hover:bg-slate-50 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-semibold tracking-tight text-slate-900 sm:text-lg">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 md:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Pill
            ok={mcpOk}
            label={mcpOk ? `MCP (${health?.mcp.toolCount ?? 0})` : 'MCP Offline'}
            title={health?.mcp.error || `Transport: ${health?.mcp.transport ?? 'stdio'}`}
            icon={Cpu}
          />
          <Pill
            ok={dbOk}
            label={dbOk ? 'MySQL Live' : 'DB Offline'}
            title={health?.database.error || `Database: ${health?.database.database ?? 'krishimitra_db'}`}
            icon={Database}
          />
          <Pill
            ok={aiOk}
            label={aiOk ? 'AI Ready' : 'AI Key Missing'}
            title={
              aiOk
                ? `OpenAI Responses API (${health?.ai.model})`
                : 'Set OPENAI_API_KEY in .env to enable AI responses'
            }
            icon={Sparkles}
          />

          <GoogleTranslateMenu
            language={language}
            onLanguageChange={onLanguageChange}
            translateUi={translateUi}
            onToggleTranslateUi={onToggleTranslateUi}
          />

          <button
            type="button"
            onClick={onRefreshHealth}
            className="shrink-0 rounded-xl border border-slate-200/90 bg-white/85 p-2 text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-emerald-700"
            title="Refresh connection status"
            aria-label="Refresh connection status"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Compact status strip for mobile & tablet (< xl) */}
      <div className="flex xl:hidden items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-emerald-950/5 px-3 py-1.5 sm:px-5">
        <DotBadge ok={mcpOk} label={mcpOk ? `MCP ${health?.mcp.toolCount ?? 0}` : 'MCP'} />
        <DotBadge ok={dbOk} label={dbOk ? 'MySQL' : 'DB Off'} />
        <DotBadge ok={aiOk} label={aiOk ? 'AI Ready' : 'No Key'} />
      </div>
    </header>
  );
};
