import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  Bug,
  FlaskConical,
  MessageSquareText,
  RefreshCw,
  Sprout,
  Sparkles,
  FileBarChart2,
  Clock,
  Cpu,
} from 'lucide-react';
import {
  fetchDashboardStats,
  formatShortDate,
  languageBadgeLabel,
  parseToolsUsed,
} from '../services/api';
import { DashboardStatsResponse, NavSection } from '../types';

interface DashboardPageProps {
  onNavigate: (section: NavSection) => void;
  onQuickPrompt: (prompt: string) => void;
  aiConfigured: boolean;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onQuickPrompt,
  aiConfigured,
}) => {
  const [stats, setStats] = useState<DashboardStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load live dashboard metrics from MySQL.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const totals = stats?.totals;
  const kpiCards = [
    {
      label: 'Total Crops',
      value: totals?.total_crops ?? '—',
      sub: 'Multilingual crop profiles',
      icon: Sprout,
      accent: 'from-emerald-500 to-green-600',
      tint: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Disease Records',
      value: totals?.total_diseases ?? '—',
      sub: 'Symptoms & safe guidance',
      icon: Bug,
      accent: 'from-amber-500 to-orange-500',
      tint: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Fertilizer Records',
      value: totals?.total_fertilizers ?? '—',
      sub: 'Soil-test guided nutrition',
      icon: FlaskConical,
      accent: 'from-teal-500 to-emerald-600',
      tint: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Farmer Queries',
      value: totals?.total_queries ?? '—',
      sub: 'Saved conversations',
      icon: MessageSquareText,
      accent: 'from-sky-500 to-blue-600',
      tint: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Recommendations',
      value: totals?.total_recommendations ?? '—',
      sub: 'Structured advisories',
      icon: BookOpenCheck,
      accent: 'from-lime-500 to-emerald-600',
      tint: 'bg-lime-50 text-lime-700',
    },
  ];

  const totalLangQueries = (stats?.queries_by_language ?? []).reduce(
    (sum, item) => sum + Number(item.count || 0),
    0
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Welcome / Hero Banner */}
      <div className="glass-card relative overflow-hidden p-4 sm:p-6 lg:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-32 h-32 w-32 rounded-full bg-lime-200/35 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center lg:gap-5">
          <div className="min-w-0 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-2.5 sm:px-3 py-1 text-[10.5px] sm:text-[11px] font-semibold text-emerald-800">
              <Cpu className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Model Context Protocol &amp; Live MySQL</span>
            </div>
            <h2 className="mt-2.5 sm:mt-3 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl lg:text-[26px]">
              Namaste! Welcome to KrishiMitra
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">
              Ask farming questions in English, हिंदी, or मराठी. Every answer and report is
              grounded directly in your structured agricultural database through validated MCP tools.
            </p>
            {!aiConfigured && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs text-amber-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>OPENAI_API_KEY</strong> is not set — dashboard, CRUD knowledge base, and
                  non-AI database reports are active.
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="btn-primary text-xs sm:text-sm px-3 sm:px-4"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              Ask AI
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="btn-secondary text-xs sm:text-sm px-3 sm:px-4"
            >
              <FileBarChart2 className="h-4 w-4 shrink-0" />
              Reports
            </button>
          </div>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="glass-card flex items-start justify-between gap-3 border-rose-200 bg-rose-50/90 p-4 text-rose-800">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <div className="text-sm font-semibold">Unable to load dashboard stats</div>
              <div className="mt-0.5 text-xs opacity-90">{error}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={load}
            className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-rose-700 shadow-sm hover:bg-rose-50"
          >
            Retry
          </button>
        </div>
      )}

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          const spanLastOnMobile = idx === kpiCards.length - 1 ? 'col-span-2 md:col-span-1' : '';
          return (
            <div key={card.label} className={`glass-card-interactive p-3.5 sm:p-5 ${spanLastOnMobile}`}>
              <div className="flex items-start justify-between gap-2">
                <div className={`rounded-xl p-2 sm:p-2.5 ${card.tint}`}>
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                {loading && (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-slate-300" />
                )}
              </div>
              <div className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {loading ? '…' : card.value}
              </div>
              <div className="mt-0.5 sm:mt-1 text-xs sm:text-sm font-medium text-slate-700">{card.label}</div>
              <div className="mt-0.5 text-[10.5px] sm:text-[11.5px] text-slate-500">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Middle Row: Language Distribution & Crop Coverage */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-12">
        <div className="glass-card p-4 sm:p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Queries by Language</h3>
              <p className="text-xs text-slate-500">Live distribution from farmer_queries</p>
            </div>
            <button
              type="button"
              onClick={load}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-700"
              aria-label="Refresh statistics"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {(stats?.queries_by_language ?? []).length === 0 && !loading ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No farmer queries recorded yet. Start a conversation in AI Assistant!
              </p>
            ) : (
              (stats?.queries_by_language ?? []).map((item) => {
                const count = Number(item.count || 0);
                const pct = totalLangQueries > 0 ? Math.round((count / totalLangQueries) * 100) : 0;
                const barColor =
                  item.language === 'mr'
                    ? 'bg-emerald-600'
                    : item.language === 'hi'
                      ? 'bg-teal-500'
                      : 'bg-sky-500';
                return (
                  <div key={item.language}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-700">
                        {languageBadgeLabel(item.language)}
                      </span>
                      <span className="text-slate-500">
                        {count} {count === 1 ? 'query' : 'queries'} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${barColor} transition-all duration-500`}
                        style={{ width: `${Math.max(pct, 6)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Try a Multilingual Question
            </div>
            <div className="space-y-2">
              {[
                'My onion leaves are turning yellow. What should I do?',
                'माझ्या कांद्याच्या पिकाची पाने पिवळी पडत आहेत, काय करावे?',
                'गेहूं की फसल में कौन सा खाद इस्तेमाल करना चाहिए?',
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onQuickPrompt(q)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-2 text-left text-xs text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
                >
                  <span className="truncate">{q}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-card p-4 sm:p-5 xl:col-span-7 overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Knowledge Coverage by Crop</h3>
              <p className="text-xs text-slate-500">
                Linked diseases, fertilizers, and pest entries in MySQL
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('knowledge')}
              className="text-xs font-medium text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
            >
              Manage DB <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
            <table className="w-full min-w-[340px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Crop</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Diseases</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Fertilizers</th>
                  <th className="py-2.5 pl-3 font-semibold text-center">Pests</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80">
                {(stats?.crop_breakdown ?? []).map((row) => (
                  <tr key={row.crop_name} className="hover:bg-emerald-50/40 transition">
                    <td className="py-3 pr-4 font-medium text-slate-800">{row.crop_name}</td>
                    <td className="py-3 px-3 text-center">
                      <span className="inline-flex min-w-[28px] justify-center rounded-lg bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                        {row.diseases}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="inline-flex min-w-[28px] justify-center rounded-lg bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                        {row.fertilizers}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-center">
                      <span className="inline-flex min-w-[28px] justify-center rounded-lg bg-sky-50 px-2 py-0.5 font-semibold text-sky-700">
                        {row.pests}
                      </span>
                    </td>
                  </tr>
                ))}
                {!loading && (stats?.crop_breakdown ?? []).length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      No crops found. Run `database/seed.sql` or add crops in Knowledge Database.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Queries & Recently Added Knowledge */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Recent Farmer Queries</h3>
              <p className="text-xs text-slate-500">Latest saved questions across languages</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              View all
            </button>
          </div>

          <div className="space-y-3">
            {(stats?.recent_queries ?? []).length === 0 && !loading ? (
              <p className="py-8 text-center text-xs text-slate-400">No queries stored yet.</p>
            ) : (
              (stats?.recent_queries ?? []).map((q) => {
                const tools = parseToolsUsed(q.tools_used);
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-100 bg-white/70 p-3.5 transition hover:border-emerald-200"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-slate-800 line-clamp-2">
                        {q.user_question}
                      </p>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 border border-emerald-200/60">
                        {languageBadgeLabel(q.response_language)}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatShortDate(q.created_at)}
                      </span>
                      {tools.length > 0 && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                          {tools.length} MCP {tools.length === 1 ? 'tool' : 'tools'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Recently Added Knowledge</h3>
              <p className="text-xs text-slate-500">Latest entries across all knowledge tables</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('knowledge')}
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Open DB
            </button>
          </div>

          <div className="space-y-2.5">
            {(stats?.recent_knowledge ?? []).length === 0 && !loading ? (
              <p className="py-8 text-center text-xs text-slate-400">No knowledge records yet.</p>
            ) : (
              (stats?.recent_knowledge ?? []).map((item) => (
                <div
                  key={`${item.category}-${item.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-white/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-slate-800">{item.title}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-slate-400">
                      <span className="capitalize font-medium text-emerald-700">{item.category}</span>
                      <span>•</span>
                      <span>{languageBadgeLabel(item.language_code)}</span>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                      item.verification_status === 'verified'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.verification_status === 'needs_review'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.verification_status.replace('_', ' ')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
