import { useState, useRef, useEffect } from "react";
import { useStats } from "../hooks/useStats";

const statCards = [
  {
    key: "total",
    label: "Total Items",
    getValue: (d: ReturnType<typeof useStats>["data"]) =>
      d?.actionItems.total ?? "—",
    icon: "📋",
    color: "text-primary-300",
  },
  {
    key: "flagged",
    label: "Flagged",
    getValue: (d: ReturnType<typeof useStats>["data"]) =>
      d?.actionItems.flagged ?? "—",
    icon: "⚠️",
    color: "text-quality-warning",
  },
  {
    key: "critical",
    label: "Critical",
    getValue: (d: ReturnType<typeof useStats>["data"]) =>
      d?.actionItems.critical ?? "—",
    icon: "🔴",
    color: "text-priority-critical",
  },
  {
    key: "overdue",
    label: "Overdue",
    getValue: (d: ReturnType<typeof useStats>["data"]) =>
      d?.actionItems.overdue ?? "—",
    icon: "⏰",
    color: "text-status-escalated",
  },
  {
    key: "pending",
    label: "Pending",
    getValue: (d: ReturnType<typeof useStats>["data"]) =>
      d?.actionItems.byStatus.pending ?? "—",
    icon: "⏳",
    color: "text-status-pending",
  },
  {
    key: "resolved",
    label: "Resolved",
    getValue: (d: ReturnType<typeof useStats>["data"]) =>
      d?.actionItems.byStatus.resolved ?? "—",
    icon: "✅",
    color: "text-status-resolved",
  },
];

export default function Header() {
  const { data, isLoading } = useStats();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className="relative z-50 glass-panel border-b border-border-dark">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-600 via-purple-600 to-pink-500 flex items-center justify-center">
            <span className="text-white font-bold text-sm">A</span>
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight">
              Artixio
            </h1>
            <p className="text-[10px] text-primary-300 uppercase tracking-widest leading-none">
              Regulatory Intelligence
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-xs text-primary-300/60 hidden sm:block">
            Compliance Triage Dashboard
          </div>

          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-600 to-pink-600 flex items-center justify-center border-2 border-border-dark hover:border-primary-500 transition-colors cursor-pointer"
            >
              <span className="text-xs font-semibold text-white">CO</span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-surface-dark border border-border-dark rounded-xl shadow-2xl shadow-black/50 z-50 animate-fade-in overflow-hidden">
                <div className="p-4 bg-gradient-to-r from-primary-900/40 to-pink-900/20 border-b border-border-dark">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-600 to-pink-600 flex items-center justify-center">
                      <span className="text-sm font-bold text-white">CO</span>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">
                        Compliance Officer
                      </div>
                      <div className="text-[10px] text-primary-300/60">
                        officer@artixio.com
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-2">
                  <div className="px-3 py-2 text-[10px] uppercase tracking-wider text-primary-300/40 font-semibold">
                    Account
                  </div>
                  <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-primary-200/80 hover:bg-surface-card/40 hover:text-white transition-colors text-left">
                    <svg className="w-4 h-4 text-primary-300/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                    My Profile
                  </button>
                  <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-primary-200/80 hover:bg-surface-card/40 hover:text-white transition-colors text-left">
                    <svg className="w-4 h-4 text-primary-300/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Settings
                  </button>

                  <div className="my-1 border-t border-border-dark/50" />

                  <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-status-escalated/80 hover:bg-status-escalated/10 hover:text-status-escalated transition-colors text-left">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                    </svg>
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 px-4 pb-3 overflow-x-auto">
        {statCards.map((card) => (
          <div
            key={card.key}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-darker/50 border border-border-dark/50 min-w-fit hover:bg-surface-card/50 transition-colors cursor-default"
          >
            <span className="text-xs">{card.icon}</span>
            <div className="flex items-center gap-1.5">
              <span
                className={`text-sm font-semibold tabular-nums ${card.color} ${isLoading ? "animate-pulse-subtle" : ""}`}
              >
                {card.getValue(data)}
              </span>
              <span className="text-[10px] text-primary-300/50 uppercase">
                {card.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </header>
  );
}
