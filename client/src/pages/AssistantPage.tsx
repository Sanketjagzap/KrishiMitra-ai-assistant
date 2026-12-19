import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AlertTriangle,
  Bot,
  ChevronDown,
  ChevronUp,
  Cpu,
  History,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Sprout,
  User,
  Wrench,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import {
  fetchConversations,
  fetchQueries,
  formatShortDate,
  languageBadgeLabel,
  parseToolsUsed,
  sendChatMessage,
} from '../services/api';
import {
  ConversationSummary,
  LanguageCode,
  LanguagePreference,
  StructuredRecommendation,
} from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  detectedLanguage?: LanguageCode;
  responseLanguage?: LanguageCode;
  toolsUsed?: string[];
  toolDetails?: Array<{ name: string; arguments: Record<string, unknown>; matchedCount: number }>;
  matchedRecordsCount?: number;
  insufficientData?: boolean;
  recommendations?: StructuredRecommendation[];
  status?: 'answered' | 'insufficient_data' | 'api_key_missing' | 'error';
  timestamp: string;
}

interface AssistantPageProps {
  language: LanguagePreference;
  onLanguageChange: (lang: LanguagePreference) => void;
  aiConfigured: boolean;
  initialPrompt?: string | null;
  onConsumeInitialPrompt?: () => void;
}

const STARTER_PROMPTS = [
  {
    lang: 'EN',
    text: 'My onion leaves are turning yellow. What should I do?',
  },
  {
    lang: 'MR',
    text: 'माझ्या कांद्याच्या पिकाची पाने पिवळी पडत आहेत, काय करावे?',
  },
  {
    lang: 'HI',
    text: 'गेहूं की फसल में कौन सा खाद इस्तेमाल करना चाहिए?',
  },
  {
    lang: 'EN',
    text: 'How do I prevent Tomato Early Blight and Leaf Curl?',
  },
];

export const AssistantPage: React.FC<AssistantPageProps> = ({
  language,
  onLanguageChange,
  aiConfigured,
  initialPrompt,
  onConsumeInitialPrompt,
}) => {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConversations = async () => {
    try {
      const list = await fetchConversations();
      setConversations(list);
    } catch {
      // Non-fatal
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
      onConsumeInitialPrompt?.();
    }
  }, [initialPrompt, onConsumeInitialPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const openConversation = async (conversationId: string) => {
    setError(null);
    setActiveConvId(conversationId);
    try {
      const records = await fetchQueries({ conversationId, limit: 100 });
      const loaded: ChatMessage[] = [];
      for (const r of records) {
        loaded.push({
          id: `u-${r.id}`,
          role: 'user',
          content: r.user_question,
          detectedLanguage: r.detected_language,
          timestamp: r.created_at,
        });
        loaded.push({
          id: `a-${r.id}`,
          role: 'assistant',
          content: r.ai_response,
          detectedLanguage: r.detected_language,
          responseLanguage: r.response_language,
          toolsUsed: parseToolsUsed(r.tools_used),
          matchedRecordsCount: r.matched_records_count,
          status: r.status === 'insufficient_data' ? 'insufficient_data' : 'answered',
          timestamp: r.created_at,
        });
      }
      setMessages(loaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load conversation');
    }
  };

  const handleNewConversation = () => {
    setActiveConvId(undefined);
    setMessages([]);
    setError(null);
    setInput('');
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    setError(null);
    setInput('');
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    const historySnapshot = messages
      .filter((m) => m.status !== 'api_key_missing' && m.status !== 'error')
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await sendChatMessage({
        message: text,
        language,
        conversationId: activeConvId,
        history: historySnapshot,
      });

      setActiveConvId(res.conversationId);

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: res.answer,
        detectedLanguage: res.detectedLanguage,
        responseLanguage: res.responseLanguage,
        toolsUsed: res.toolsUsed,
        toolDetails: res.toolDetails,
        matchedRecordsCount: res.matchedRecordsCount,
        insufficientData: res.insufficientData,
        recommendations: res.recommendations,
        status: res.status,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      if (res.status !== 'api_key_missing') {
        loadConversations();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to communicate with AI backend';
      setError(msg);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `**Error:** ${msg}. Please verify that the backend server and MySQL database are running.`,
          status: 'error',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:gap-5 xl:grid-cols-12 h-[calc(100dvh-190px)] md:h-[calc(100dvh-146px)] xl:h-[calc(100dvh-120px)] min-h-[460px]">
      {/* Chat History Sidebar (Desktop >= xl) */}
      <div className="glass-card hidden xl:flex xl:col-span-3 flex-col overflow-hidden p-4">
        <button
          type="button"
          onClick={handleNewConversation}
          className="btn-primary w-full justify-center mb-4"
        >
          <MessageSquarePlus className="h-4 w-4" />
          New Conversation
        </button>

        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1 mb-2">
          Saved Chat History
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {conversations.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">
              No saved chats yet.
            </p>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.conversation_id}
                type="button"
                onClick={() => openConversation(conv.conversation_id)}
                className={`w-full rounded-xl p-2.5 text-left transition ${
                  activeConvId === conv.conversation_id
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-950'
                    : 'border border-transparent hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="truncate text-xs font-medium">{conv.title || 'Conversation'}</div>
                <div className="mt-1 flex items-center justify-between text-[10.5px] text-slate-400">
                  <span>{languageBadgeLabel(conv.language)}</span>
                  <span>{formatShortDate(conv.last_message_at)}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="glass-card xl:col-span-9 flex flex-col overflow-hidden">
        {/* Top bar inside chat */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100/90 px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Bot className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs sm:text-sm font-semibold text-slate-900">KrishiMitra Agent</div>
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-500">
                <Cpu className="h-3 w-3 shrink-0 text-emerald-600" />
                <span className="truncate">OpenAI Responses API + Live MCP Tool Calling</span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setHistoryDrawerOpen(true)}
              className="btn-secondary min-h-[34px] py-1.5 px-2.5 text-xs xl:hidden"
              title="Saved chat history"
            >
              <History className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">History</span>
            </button>
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguagePreference)}
              translate="no"
              className="notranslate rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500 max-w-[92px] sm:max-w-none"
              aria-label="Chat response language"
            >
              <option value="auto">Auto</option>
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
              <option value="mr">मराठी</option>
            </select>
            <button
              type="button"
              onClick={handleNewConversation}
              className="btn-secondary min-h-[34px] py-1.5 px-2.5 text-xs xl:hidden"
              title="Start new conversation"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New</span>
            </button>
          </div>
        </div>

        {/* Missing OpenAI API Key Warning */}
        {!aiConfigured && (
          <div className="mx-4 mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-900 sm:mx-5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <span className="font-semibold">OpenAI API key not configured:</span> Add{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5">OPENAI_API_KEY</code> and{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5">OPENAI_MODEL</code> to your root{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5">.env</code> file to enable live AI
              chat. No mock or fake AI responses are ever returned.
            </div>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-5 sm:py-5 space-y-4 sm:space-y-5">
          {messages.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center text-center px-1 py-4 sm:py-8">
              <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 text-white shadow-lg shadow-emerald-900/20">
                <Sprout className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-semibold text-slate-900">
                Ask about crops, diseases, pests, fertilizers, or weather
              </h3>
              <p className="mt-1.5 max-w-md text-[11.5px] sm:text-xs leading-relaxed text-slate-500">
                I search the live MySQL knowledge base through validated MCP tools and respond in
                English, हिंदी, or मराठी without fabricating agricultural facts.
              </p>

              <div className="mt-5 sm:mt-6 grid w-full max-w-2xl grid-cols-1 gap-2 sm:gap-2.5 sm:grid-cols-2">
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.text}
                    type="button"
                    onClick={() => handleSend(item.text)}
                    className="group rounded-2xl border border-emerald-950/10 bg-white/80 p-3.5 text-left shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/70"
                  >
                    <span className="inline-block rounded-md bg-emerald-100/80 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                      {item.lang}
                    </span>
                    <p className="mt-1.5 text-xs font-medium text-slate-700 group-hover:text-emerald-950">
                      {item.text}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isExpanded = Boolean(expandedTools[msg.id]);

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div
                      className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        msg.status === 'api_key_missing' || msg.status === 'error'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-600 text-white shadow-sm'
                      }`}
                    >
                      {msg.status === 'api_key_missing' || msg.status === 'error' ? (
                        <AlertTriangle className="h-4 w-4" />
                      ) : (
                        <Bot className="h-4 w-4" />
                      )}
                    </div>
                  )}

                  <div className="min-w-0 max-w-[90%] sm:max-w-[82%] lg:max-w-[78%] space-y-2.5">
                    <div
                      className={`rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-[13.5px] sm:text-sm shadow-sm overflow-x-auto ${
                        isUser
                          ? 'bg-gradient-to-br from-emerald-600 to-green-700 text-white rounded-tr-sm'
                          : msg.status === 'api_key_missing'
                            ? 'border border-amber-200 bg-amber-50/95 text-amber-950 rounded-tl-sm'
                            : msg.status === 'error'
                              ? 'border border-rose-200 bg-rose-50/95 text-rose-900 rounded-tl-sm'
                              : 'border border-slate-200/80 bg-white/95 text-slate-800 rounded-tl-sm'
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      ) : (
                        <div className="markdown-body">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      )}
                    </div>

                    {/* Structured recommendation cards */}
                    {!isUser && msg.recommendations && msg.recommendations.length > 0 && (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {msg.recommendations.map((rec, idx) => (
                          <div
                            key={`${msg.id}-rec-${idx}`}
                            className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-semibold text-emerald-950">
                                {rec.title}
                              </span>
                              {rec.crop && (
                                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-emerald-700 border border-emerald-200/70">
                                  {rec.crop}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600 line-clamp-3">
                              {rec.summary}
                            </p>
                            {rec.expert_consultation_required && (
                              <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-amber-700">
                                <ShieldCheck className="h-3 w-3" />
                                Confirm with agricultural expert / KVK
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Metadata & MCP tool trace */}
                    {!isUser && (
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 px-1">
                        {msg.responseLanguage && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-medium text-slate-600">
                            Reply: {languageBadgeLabel(msg.responseLanguage)}
                          </span>
                        )}
                        {msg.matchedRecordsCount !== undefined && msg.toolsUsed && msg.toolsUsed.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTools((prev) => ({
                                ...prev,
                                [msg.id]: !prev[msg.id],
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 hover:bg-emerald-100"
                          >
                            <Wrench className="h-3 w-3" />
                            {msg.toolsUsed.length} MCP {msg.toolsUsed.length === 1 ? 'tool' : 'tools'} ·{' '}
                            {msg.matchedRecordsCount} DB records
                            {isExpanded ? (
                              <ChevronUp className="h-3 w-3" />
                            ) : (
                              <ChevronDown className="h-3 w-3" />
                            )}
                          </button>
                        )}
                        <span>{formatShortDate(msg.timestamp)}</span>
                      </div>
                    )}

                    {!isUser && isExpanded && msg.toolsUsed && (
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 text-[11px]">
                        <div className="font-semibold text-slate-700 mb-1.5">
                          MCP Tool Invocations
                        </div>
                        <div className="space-y-1">
                          {(msg.toolDetails && msg.toolDetails.length > 0
                            ? msg.toolDetails
                            : msg.toolsUsed.map((name) => ({
                                name,
                                arguments: {},
                                matchedCount: 0,
                              }))
                          ).map((td, idx) => (
                            <div
                              key={`${msg.id}-td-${idx}`}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 border border-slate-100"
                            >
                              <code className="text-[11px] font-semibold text-emerald-700">
                                {td.name}
                              </code>
                              <span className="text-[10.5px] text-slate-500">
                                {td.matchedCount} matched
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200/90 text-slate-700">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white/95 px-4 py-3 shadow-sm">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="flex gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce" />
                  </span>
                  <span>Searching MySQL via MCP tools &amp; generating answer...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="border-t border-slate-100 bg-white/75 p-3 sm:p-4"
        >
          {error && (
            <div className="mb-2 text-xs text-rose-600 font-medium px-1">{error}</div>
          )}
          <div className="flex items-end gap-2.5">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask in English, हिंदी, or मराठी... (Enter to send, Shift+Enter for new line)"
              className="glass-input resize-none py-2.5"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="btn-primary h-[44px] px-5 shrink-0"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
          <p className="mt-1.5 sm:mt-2 px-1 text-[10px] sm:text-[10.5px] text-slate-400">
            Safety reminder: KrishiMitra never prescribes unverified pesticide dosages. Always
            verify field treatments with a qualified agricultural expert.
          </p>
        </form>
      </div>

      {/* Saved Chat History Modal for mobile / tablet / < xl */}
      <Modal
        open={historyDrawerOpen}
        onClose={() => setHistoryDrawerOpen(false)}
        title="Saved Chat History"
        subtitle="Tap any conversation to resume"
        maxWidth="max-w-md"
      >
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              handleNewConversation();
              setHistoryDrawerOpen(false);
            }}
            className="btn-primary w-full justify-center mb-3"
          >
            <MessageSquarePlus className="h-4 w-4" />
            New Conversation
          </button>
          {conversations.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">No saved chats yet.</p>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.conversation_id}
                type="button"
                onClick={() => {
                  openConversation(conv.conversation_id);
                  setHistoryDrawerOpen(false);
                }}
                className={`w-full rounded-xl p-3 text-left transition border ${
                  activeConvId === conv.conversation_id
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'border-slate-100 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="truncate text-xs font-medium">{conv.title || 'Conversation'}</div>
                <div className="mt-1 flex items-center justify-between text-[10.5px] text-slate-400">
                  <span>{languageBadgeLabel(conv.language)}</span>
                  <span>{formatShortDate(conv.last_message_at)}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
};
