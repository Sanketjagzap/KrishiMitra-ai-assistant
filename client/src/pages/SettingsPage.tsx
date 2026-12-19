import React from 'react';
import {
  CheckCircle2,
  Cpu,
  Database,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import { HealthResponse, LanguagePreference } from '../types';

interface SettingsPageProps {
  health: HealthResponse | null;
  healthError: string | null;
  onRefresh: () => void;
  language: LanguagePreference;
  onLanguageChange: (lang: LanguagePreference) => void;
  translateUi: boolean;
  onToggleTranslateUi: (enabled: boolean) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  health,
  healthError,
  onRefresh,
  language,
  onLanguageChange,
  translateUi,
  onToggleTranslateUi,
}) => {
  const dbOk = Boolean(health?.database.connected) && !healthError;
  const mcpOk = Boolean(health?.mcp.connected) && !healthError;
  const aiOk = Boolean(health?.ai.configured) && !healthError;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Status Grid */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
              <Database className="h-5 w-5" />
            </div>
            {dbOk ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : (
              <XCircle className="h-5 w-5 text-amber-500" />
            )}
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">MySQL Database</h3>
          <p className="mt-1 text-xs text-slate-500">
            {dbOk
              ? `Connected to ${health?.database.database} (${health?.database.host})`
              : health?.database.error || healthError || 'Not connected'}
          </p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-sky-50 p-2.5 text-sky-700">
              <Cpu className="h-5 w-5" />
            </div>
            {mcpOk ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : (
              <XCircle className="h-5 w-5 text-amber-500" />
            )}
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">MCP Server</h3>
          <p className="mt-1 text-xs text-slate-500">
            {mcpOk
              ? `Transport: ${health?.mcp.transport} · ${health?.mcp.toolCount} tools live`
              : health?.mcp.error || 'Disconnected'}
          </p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
              <Sparkles className="h-5 w-5" />
            </div>
            {aiOk ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : (
              <XCircle className="h-5 w-5 text-amber-500" />
            )}
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">OpenAI Responses API</h3>
          <p className="mt-1 text-xs text-slate-500">
            {aiOk
              ? `Configured · Model: ${health?.ai.model}`
              : 'OPENAI_API_KEY is empty. Add it to .env on the backend.'}
          </p>
        </div>
      </div>

      {/* Multilingual preference & Security notice */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-slate-900">Language Preference</h3>
          <p className="mt-1 text-xs text-slate-500">
            Choose automatic language detection or force a specific response language for the AI
            assistant and reports.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {[
              { id: 'auto', label: 'Auto Detect', sub: 'Matches farmer input' },
              { id: 'en', label: 'English', sub: 'English responses' },
              { id: 'hi', label: 'हिंदी (Hindi)', sub: 'Hindi responses' },
              { id: 'mr', label: 'मराठी (Marathi)', sub: 'Marathi responses' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLanguageChange(opt.id as LanguagePreference)}
                translate="no"
                className={`notranslate rounded-xl border p-3 text-left transition ${
                  language === opt.id
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                    : 'border-slate-200/80 bg-white/75 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-semibold">{opt.label}</div>
                <div className="text-[11px] text-slate-500">{opt.sub}</div>
              </button>
            ))}
          </div>

          <label className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={translateUi}
              onChange={(e) => onToggleTranslateUi(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-xs text-slate-700 leading-relaxed">
              <strong className="text-slate-900">Translate full app UI (Google Translate)</strong>
              <br />
              Automatically translates the entire page when Hindi or Marathi is selected, without
              modifying stored MySQL database records.
            </span>
          </label>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-2 text-emerald-800">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="text-sm font-semibold text-slate-900">Security &amp; Architecture</h3>
          </div>
          <ul className="mt-3 space-y-2 text-xs text-slate-600 leading-relaxed list-disc pl-4">
            <li>API keys and MySQL credentials never leave the backend server environment.</li>
            <li>All database reads use parameterized SQL inside READ ONLY transactions.</li>
            <li>Write operations are restricted to validated Zod schemas in dedicated MCP tools.</li>
            <li>No unrestricted SQL execution tool is ever exposed to the AI agent.</li>
          </ul>
          <button
            type="button"
            onClick={onRefresh}
            className="btn-secondary mt-4 text-xs py-2 px-3"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Re-check System Health
          </button>
        </div>
      </div>

      {/* Discovered MCP Tools Catalog */}
      <div className="glass-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-emerald-700" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Discovered MCP Tools ({health?.mcp.toolCount ?? 0})
              </h3>
              <p className="text-xs text-slate-500">
                Live tool definitions fetched via MCP <code>listTools()</code>
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 p-3.5 sm:p-5 md:grid-cols-2">
          {(health?.mcp.tools ?? []).length === 0 ? (
            <p className="col-span-2 py-8 text-center text-xs text-slate-400">
              No MCP tools discovered yet. Ensure `mcp-server` is built and connected.
            </p>
          ) : (
            (health?.mcp.tools ?? []).map((tool) => (
              <div
                key={tool.name}
                className="rounded-xl border border-slate-200/80 bg-white/80 p-3.5 sm:p-4 min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <code translate="no" className="notranslate text-xs font-bold text-emerald-700 break-all">{tool.name}</code>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                    Zod Validated
                  </span>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-600">
                  {tool.description}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
