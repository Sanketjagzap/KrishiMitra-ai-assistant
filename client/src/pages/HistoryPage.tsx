import React, { useCallback, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  RefreshCw,
  Search,
  Wrench,
} from 'lucide-react';
import {
  fetchQueries,
  formatShortDate,
  languageBadgeLabel,
  parseToolsUsed,
} from '../services/api';
import { FarmerQueryRecord, LanguageCode } from '../types';

export const HistoryPage: React.FC = () => {
  const [queries, setQueries] = useState<FarmerQueryRecord[]>([]);
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState<'' | LanguageCode>('');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await fetchQueries({
        search: search.trim() || undefined,
        language: language || undefined,
        limit: 80,
      });
      setQueries(rows);
    } finally {
      setLoading(false);
    }
  }, [search, language]);

  useEffect(() => {
    const t = window.setTimeout(load, 180);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="glass-card p-3.5 sm:p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions or AI responses..."
              className="glass-input pl-9"
            />
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as '' | LanguageCode)}
            className="glass-input sm:w-44"
          >
            <option value="">All Languages</option>
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
            <option value="mr">मराठी (Marathi)</option>
          </select>
        </div>

        <button type="button" onClick={load} className="btn-secondary w-full sm:w-auto text-xs shrink-0">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="space-y-3">
        {!loading && queries.length === 0 && (
          <div className="glass-card py-14 text-center text-sm text-slate-400">
            No farmer queries found matching your filter.
          </div>
        )}

        {queries.map((q) => {
          const isOpen = expandedId === q.id;
          const tools = parseToolsUsed(q.tools_used);
          return (
            <div key={q.id} className="glass-card overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? null : q.id)}
                className="flex w-full items-start justify-between gap-4 p-4 sm:p-5 text-left transition hover:bg-emerald-50/35"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-semibold text-slate-900 break-words">{q.user_question}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-[11px]">
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                      {languageBadgeLabel(q.response_language)}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium capitalize text-slate-600">
                      {q.status.replace('_', ' ')}
                    </span>
                    {tools.length > 0 && (
                      <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 font-medium text-sky-700 break-all">
                        <Wrench className="h-3 w-3 shrink-0" />
                        <span>{tools.join(', ')}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Clock className="h-3 w-3" />
                      {formatShortDate(q.created_at)}
                    </span>
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                )}
              </button>

              {isOpen && (
                <div className="border-t border-slate-100 bg-emerald-50/30 px-5 py-4">
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                    Stored Response ({q.matched_records_count} matched DB records)
                  </div>
                  <div className="markdown-body">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{q.ai_response}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
