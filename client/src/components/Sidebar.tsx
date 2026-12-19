import React from 'react';
import {
  LayoutDashboard,
  MessageSquareText,
  FileBarChart2,
  Database,
  History,
  Settings,
  X,
  Sprout,
} from 'lucide-react';
import { NavSection } from '../types';
import { Logo } from './Logo';

interface SidebarProps {
  active: NavSection;
  onSelect: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  shortLabel: string;
  sublabel: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', sublabel: 'Live overview', icon: LayoutDashboard },
  { id: 'assistant', label: 'AI Assistant', shortLabel: 'Chat', sublabel: 'MCP farming chat', icon: MessageSquareText },
  { id: 'reports', label: 'Reports', shortLabel: 'Reports', sublabel: 'Export CSV & PDF', icon: FileBarChart2 },
  { id: 'knowledge', label: 'Knowledge Database', shortLabel: 'DB', sublabel: 'Crops, diseases & more', icon: Database },
  { id: 'history', label: 'Query History', shortLabel: 'History', sublabel: 'Past conversations', icon: History },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', sublabel: 'MCP & system health', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  active,
  onSelect,
  mobileOpen,
  onCloseMobile,
}) => {
  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-6 flex items-center justify-between px-2 pt-1">
          <Logo />
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.id);
                  onCloseMobile();
                }}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600 to-green-700 text-white shadow-md shadow-emerald-900/15'
                    : 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-900'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition ${
                    isActive ? 'text-emerald-100' : 'text-slate-400 group-hover:text-emerald-700'
                  }`}
                />
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-medium leading-tight">
                    {item.label}
                  </div>
                  <div
                    className={`truncate text-[11px] leading-tight mt-0.5 ${
                      isActive ? 'text-emerald-100/85' : 'text-slate-400'
                    }`}
                  >
                    {item.sublabel}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/90 to-green-50/70 p-3.5">
        <div className="flex items-center gap-2 text-emerald-800">
          <Sprout className="h-4 w-4 shrink-0" />
          <span className="text-xs font-semibold">Expert Verification Notice</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-emerald-900/75">
          KrishiMitra answers strictly from stored MySQL knowledge via MCP. Always confirm field
          diagnoses and chemical inputs with a local KVK expert.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sticky sidebar */}
      <aside className="no-print hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:w-[252px] xl:w-[264px] lg:shrink-0 lg:flex-col lg:overflow-y-auto border-r border-emerald-950/10 bg-white/65 backdrop-blur-xl">
        {navContent}
      </aside>

      {/* Mobile / Tablet slide-over drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-[280px] max-w-[85vw] flex-col overflow-y-auto bg-white/95 backdrop-blur-xl shadow-2xl pb-safe">
            {navContent}
          </aside>
        </div>
      )}

      {/* Mobile bottom tab navigation bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="no-print fixed inset-x-0 bottom-0 z-40 flex md:hidden items-center justify-around border-t border-emerald-950/10 bg-white/90 px-1 pt-1.5 pb-safe backdrop-blur-xl shadow-[0_-4px_24px_-12px_rgba(16,60,30,0.18)]"
      >
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition ${
                isActive ? 'text-emerald-700' : 'text-slate-500 active:bg-slate-100'
              }`}
            >
              <span
                className={`flex h-7 w-10 items-center justify-center rounded-full transition ${
                  isActive ? 'bg-emerald-100 text-emerald-700' : ''
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="truncate max-w-[58px]">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
