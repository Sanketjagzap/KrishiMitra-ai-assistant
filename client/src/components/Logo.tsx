import React from 'react';

export const Logo: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 shadow-md shadow-emerald-900/20">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 20V11"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12 13C12 8.8 15.2 5.5 19.5 5.5C19.5 9.8 16.2 13 12 13Z"
            fill="rgba(255,255,255,0.92)"
          />
          <path
            d="M12 15C12 11.4 9.2 8.5 5.5 8.5C5.5 12.1 8.4 15 12 15Z"
            fill="rgba(220,252,231,0.88)"
          />
          <circle cx="12" cy="4.5" r="1.5" fill="#bbf7d0" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight notranslate" translate="no">
          <div className="text-[15px] font-bold tracking-tight text-slate-900">
            Krishi<span className="text-emerald-700">Mitra</span>
          </div>
          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-emerald-700/80">
            MCP AI Assistant
          </div>
        </div>
      )}
    </div>
  );
};
