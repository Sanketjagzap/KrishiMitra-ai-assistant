import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AlertCircle,
  Cpu,
  Download,
  FileBarChart2,
  Printer,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { formatShortDate, generateReport } from '../services/api';
import { LanguageCode, LanguagePreference, ReportResponse } from '../types';

interface ReportsPageProps {
  globalLanguage: LanguagePreference;
  aiConfigured: boolean;
}

const PRESET_REQUESTS = [
  'Generate a report of all onion crop diseases.',
  'Show the most common farming problems.',
  'Give me a summary of all fertilizer records.',
  'Generate a report of stored farmer queries.',
  'Show the number of queries by language.',
  'Provide a full crop coverage overview.',
];

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ globalLanguage, aiConfigured }) => {
  const [requestText, setRequestText] = useState(PRESET_REQUESTS[0]);
  const [useAi, setUseAi] = useState(aiConfigured);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ReportResponse | null>(null);

  const reportLanguage: LanguageCode =
    globalLanguage === 'auto' ? 'en' : globalLanguage;

  const handleGenerate = async (overrideRequest?: string) => {
    const req = (overrideRequest ?? requestText).trim();
    if (!req) return;
    setRequestText(req);
    setLoading(true);
    setError(null);
    try {
      const data = await generateReport({
        request: req,
        language: reportLanguage,
        useAi: aiConfigured ? useAi : false,
      });
      setReport(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate report from MySQL via MCP.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (!report || !report.records || report.records.length === 0) return;
    const columns = Object.keys(report.records[0]);
    const rows = [
      columns.map(escapeCsvCell).join(','),
      ...report.records.map((rec) => columns.map((c) => escapeCsvCell(rec[c])).join(',')),
    ];
    // Include UTF-8 BOM so Hindi/Marathi Devanagari text renders cleanly in Excel
    const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `krishimitra-${report.report_type}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const columns =
    report && report.records.length > 0 ? Object.keys(report.records[0]) : [];
  const maxBreakdown = Math.max(
    ...(report?.breakdown ?? []).map((b) => Number(b.count || 0)),
    1
  );

  return (
    <div className="space-y-6">
      {/* Report Request Input Card */}
      <div className="no-print glass-card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Natural Language Database Reports
            </h2>
            <p className="text-xs text-slate-500">
              Every statistic and table row is queried live from MySQL via MCP{' '}
              <code className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700">
                generate_database_report
              </code>
              .
            </p>
          </div>
          {aiConfigured && (
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={useAi}
                onChange={(e) => setUseAi(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Add AI narrative summary
            </label>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleGenerate();
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={requestText}
            onChange={(e) => setRequestText(e.target.value)}
            placeholder="e.g., Generate a report of all onion crop diseases."
            className="glass-input flex-1"
          />
          <button
            type="submit"
            disabled={loading || !requestText.trim()}
            className="btn-primary w-full sm:w-auto shrink-0"
          >
            {loading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <FileBarChart2 className="h-4 w-4" />
            )}
            Generate Report
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-1.5 sm:gap-2">
          {PRESET_REQUESTS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handleGenerate(preset)}
              className="rounded-full border border-emerald-950/10 bg-white/80 px-2.5 py-1.5 sm:px-3 text-[11px] sm:text-[11.5px] font-medium text-slate-700 text-left transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="glass-card flex items-center gap-2.5 border-rose-200 bg-rose-50/90 p-4 text-xs text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Report Output */}
      {report && (
        <div className="print-area glass-card p-4 sm:p-6 space-y-5 sm:space-y-6 overflow-hidden">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200/70">
                  <Cpu className="h-3 w-3" />
                  {report.mode === 'ai_mcp' ? 'AI + MCP Live Report' : 'Direct MySQL MCP Report'}
                </span>
                <span className="text-[11px] text-slate-400">
                  Generated {formatShortDate(report.generated_at)}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 break-words">{report.title}</h3>
              <p className="mt-1 text-xs text-slate-500 break-words">Request: “{report.request}”</p>
            </div>

            <div className="no-print grid grid-cols-2 sm:flex shrink-0 gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={report.records.length === 0}
                className="btn-secondary text-xs py-2 px-3"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="btn-secondary text-xs py-2 px-3"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / PDF
              </button>
            </div>
          </div>

          {/* Totals strip */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-4 xl:grid-cols-7">
            {Object.entries(report.totals || {}).map(([key, val]) => (
              <div
                key={key}
                className="rounded-xl border border-emerald-950/8 bg-emerald-50/40 px-3 py-2.5 text-center"
              >
                <div className="text-lg font-bold text-emerald-900">{String(val)}</div>
                <div className="text-[10.5px] font-medium capitalize text-slate-500">
                  {key.replace('total_', '')}
                </div>
              </div>
            ))}
          </div>

          {/* AI Executive Summary if available */}
          {report.ai_summary ? (
            <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/75 to-white p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <Sparkles className="h-4 w-4" />
                AI Executive Summary (Grounded in Retrieved MySQL Records)
              </div>
              <div className="markdown-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{report.ai_summary}</ReactMarkdown>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600">
              {report.note}
            </div>
          )}

          {/* Breakdown bars */}
          {report.breakdown && report.breakdown.length > 0 && (
            <div>
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Breakdown Summary
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {report.breakdown.map((item) => {
                  const count = Number(item.count || 0);
                  const pct = Math.round((count / maxBreakdown) * 100);
                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-100 bg-white/80 p-3"
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium capitalize text-slate-700">
                          {String(item.label).replace(/_/g, ' ')}
                        </span>
                        <span className="font-bold text-emerald-700">{count}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-600"
                          style={{ width: `${Math.max(pct, 6)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actual Database Records Table */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Actual Database Records ({report.record_count})
              </h4>
            </div>

            {report.records.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
                No matching records found in MySQL for this report filter.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/90 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      {columns.map((col) => (
                        <th key={col} className="whitespace-nowrap px-3.5 py-2.5 font-semibold">
                          {col.replace(/_/g, ' ')}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {report.records.map((rec, rowIdx) => (
                      <tr key={rowIdx} className="hover:bg-emerald-50/35">
                        {columns.map((col) => (
                          <td
                            key={col}
                            className="max-w-[280px] px-3.5 py-2.5 align-top text-slate-700"
                          >
                            <div className="line-clamp-3">
                              {rec[col] === null || rec[col] === undefined
                                ? '—'
                                : String(rec[col])}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {!report && !loading && (
        <div className="glass-card flex flex-col items-center justify-center py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <FileBarChart2 className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-700">
            Select a preset report or type a custom request above
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Export generated reports as UTF-8 CSV (Excel-ready for Hindi/Marathi) or printable PDF.
          </p>
        </div>
      )}
    </div>
  );
};
