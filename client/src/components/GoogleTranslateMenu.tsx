import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Languages, RotateCcw } from 'lucide-react';
import { isGoogleTranslateReady } from '../services/googleTranslate';
import { LanguagePreference } from '../types';

interface GoogleTranslateMenuProps {
  language: LanguagePreference;
  onLanguageChange: (lang: LanguagePreference) => void;
  translateUi: boolean;
  onToggleTranslateUi: (enabled: boolean) => void;
}

const OPTIONS: Array<{ id: LanguagePreference; label: string; native: string }> = [
  { id: 'auto', label: 'Auto Detect', native: 'AI matches query' },
  { id: 'en', label: 'English', native: 'Original app language' },
  { id: 'hi', label: 'हिंदी', native: 'Hindi — Google Translate' },
  { id: 'mr', label: 'मराठी', native: 'Marathi — Google Translate' },
];

function shortButtonLabel(lang: LanguagePreference): string {
  switch (lang) {
    case 'hi':
      return 'हिंदी';
    case 'mr':
      return 'मराठी';
    case 'en':
      return 'EN';
    default:
      return 'Translate';
  }
}

export const GoogleTranslateMenu: React.FC<GoogleTranslateMenuProps> = ({
  language,
  onLanguageChange,
  translateUi,
  onToggleTranslateUi,
}) => {
  const [open, setOpen] = useState(false);
  const [widgetReady, setWidgetReady] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const check = () => setWidgetReady(isGoogleTranslateReady());
    check();
    const timer = window.setInterval(check, 1200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const isTranslated = translateUi && (language === 'hi' || language === 'mr');

  return (
    <div ref={containerRef} translate="no" className="notranslate relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Google Translate — change app & AI language"
        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] sm:text-xs font-medium shadow-sm transition ${
          isTranslated
            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            : 'border-slate-200/90 bg-white/95 text-slate-700 hover:bg-slate-50'
        }`}
      >
        <Languages className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
        <span className="max-w-[74px] sm:max-w-none truncate">
          {shortButtonLabel(language)}
        </span>
        <ChevronDown
          className={`h-3 w-3 shrink-0 opacity-70 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 z-50 w-[264px] max-w-[calc(100vw-24px)] rounded-2xl border border-emerald-950/10 bg-white/95 p-2 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center justify-between px-2.5 py-2 border-b border-slate-100">
            <div className="flex items-center gap-1.5">
              <Languages className="h-4 w-4 text-emerald-700" />
              <span className="text-xs font-bold text-slate-900">Google Translate</span>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                widgetReady
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${widgetReady ? 'bg-emerald-500' : 'bg-amber-500'}`}
              />
              {widgetReady ? 'Ready' : 'Loading'}
            </span>
          </div>

          <div className="py-1.5 space-y-0.5">
            {OPTIONS.map((opt) => {
              const active = language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onLanguageChange(opt.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition ${
                    active
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="text-[10.5px] text-slate-400">{opt.native}</div>
                  </div>
                  {active && <Check className="h-4 w-4 shrink-0 text-emerald-600" />}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-100 pt-2 px-2 pb-1 space-y-2">
            <label className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-700 cursor-pointer">
              <span>Translate entire app UI</span>
              <input
                type="checkbox"
                checked={translateUi}
                onChange={(e) => onToggleTranslateUi(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
            </label>

            {isTranslated && (
              <button
                type="button"
                onClick={() => {
                  onLanguageChange('en');
                  setOpen(false);
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-3 w-3" />
                Reset to Original English
              </button>
            )}

            {!widgetReady && (
              <p className="text-[10px] leading-snug text-amber-700 bg-amber-50/80 rounded-lg px-2 py-1.5">
                Needs internet access (and ad-blocker disabled for{' '}
                <code>translate.google.com</code>) to load Google Translate.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
