import { useState, useRef, useEffect } from "react";
import type { ActionItemFilters } from "../types";
import { useAuthorities } from "../hooks/useData";

interface FilterBarProps {
  filters: ActionItemFilters;
  onFiltersChange: (filters: ActionItemFilters) => void;
}

const STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending", color: "bg-status-pending" },
  { value: "IN_PROGRESS", label: "In Progress", color: "bg-status-in-progress" },
  { value: "RESOLVED", label: "Resolved", color: "bg-status-resolved" },
  { value: "ESCALATED", label: "Escalated", color: "bg-status-escalated" },
  { value: "DISMISSED", label: "Dismissed", color: "bg-status-dismissed" },
];

const PRIORITY_OPTIONS = [
  { value: "CRITICAL", label: "Critical", color: "bg-priority-critical" },
  { value: "HIGH", label: "High", color: "bg-priority-high" },
  { value: "MEDIUM", label: "Medium", color: "bg-priority-medium" },
  { value: "LOW", label: "Low", color: "bg-priority-low" },
];

export default function FilterBar({ filters, onFiltersChange }: FilterBarProps) {
  const { data: authorities } = useAuthorities();
  const [searchInput, setSearchInput] = useState(filters.search || "");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedStatuses = filters.status?.split(",").filter(Boolean) || [];
  const selectedPriorities = filters.priority?.split(",").filter(Boolean) || [];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function toggleArrayFilter(key: "status" | "priority", value: string, current: string[]) {
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onFiltersChange({
      ...filters,
      [key]: updated.length > 0 ? updated.join(",") : undefined,
      page: 1,
    });
  }

  function handleSearch() {
    onFiltersChange({ ...filters, search: searchInput || undefined, page: 1 });
  }

  function clearAll() {
    setSearchInput("");
    onFiltersChange({ page: 1, pageSize: filters.pageSize });
  }

  const hasActiveFilters =
    filters.status || filters.priority || filters.authorityId ||
    filters.flagged || filters.search || filters.overdue;

  return (
    <div className="flex items-center gap-2 px-4 py-2 border-b border-border-dark/50 bg-surface-darker/60 flex-wrap" ref={dropdownRef}>
      <div className="flex items-center gap-1">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Search..."
          className="w-44 bg-surface-darker border border-border-dark rounded-md px-2.5 py-1.5 text-xs text-white placeholder:text-primary-300/30 focus:outline-none focus:border-primary-600 transition-colors"
        />
        <button
          onClick={handleSearch}
          className="px-2 py-1.5 bg-primary-700/60 hover:bg-primary-600 rounded-md text-xs text-white transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
        </button>
      </div>

      <div className="w-px h-5 bg-border-dark/50" />

      <DropdownFilter
        label="Status"
        isOpen={openDropdown === "status"}
        onToggle={() => setOpenDropdown(openDropdown === "status" ? null : "status")}
        activeCount={selectedStatuses.length}
      >
        {STATUS_OPTIONS.map((opt) => (
          <DropdownCheckbox
            key={opt.value}
            label={opt.label}
            color={opt.color}
            checked={selectedStatuses.includes(opt.value)}
            onChange={() => toggleArrayFilter("status", opt.value, selectedStatuses)}
          />
        ))}
      </DropdownFilter>

      <DropdownFilter
        label="Priority"
        isOpen={openDropdown === "priority"}
        onToggle={() => setOpenDropdown(openDropdown === "priority" ? null : "priority")}
        activeCount={selectedPriorities.length}
      >
        {PRIORITY_OPTIONS.map((opt) => (
          <DropdownCheckbox
            key={opt.value}
            label={opt.label}
            color={opt.color}
            checked={selectedPriorities.includes(opt.value)}
            onChange={() => toggleArrayFilter("priority", opt.value, selectedPriorities)}
          />
        ))}
      </DropdownFilter>

      <select
        value={filters.authorityId || ""}
        onChange={(e) =>
          onFiltersChange({ ...filters, authorityId: e.target.value || undefined, page: 1 })
        }
        className="bg-surface-darker border border-border-dark rounded-md px-2 py-1.5 text-xs text-primary-200 focus:outline-none focus:border-primary-600 transition-colors"
      >
        <option value="">Authority</option>
        {authorities?.map((auth) => (
          <option key={auth.id} value={auth.id}>
            {auth.abbreviation}
          </option>
        ))}
      </select>

      <div className="w-px h-5 bg-border-dark/50" />

      <TogglePill
        label="⚠ Flagged"
        active={filters.flagged === "true"}
        onClick={() =>
          onFiltersChange({
            ...filters,
            flagged: filters.flagged === "true" ? undefined : "true",
            page: 1,
          })
        }
      />
      <TogglePill
        label="⏰ Overdue"
        active={filters.overdue === "true"}
        onClick={() =>
          onFiltersChange({
            ...filters,
            overdue: filters.overdue === "true" ? undefined : "true",
            page: 1,
          })
        }
      />

      {hasActiveFilters && (
        <>
          <div className="w-px h-5 bg-border-dark/50" />
          <button
            onClick={clearAll}
            className="text-[10px] text-primary-400 hover:text-primary-200 transition-colors px-1"
          >
            Clear all
          </button>
        </>
      )}
    </div>
  );
}


function DropdownFilter({
  label,
  isOpen,
  onToggle,
  activeCount,
  children,
}: {
  label: string;
  isOpen: boolean;
  onToggle: () => void;
  activeCount: number;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs transition-colors ${
          activeCount > 0
            ? "bg-primary-700/30 border-primary-600/50 text-primary-200"
            : "bg-surface-darker border-border-dark text-primary-300/60 hover:text-primary-200 hover:border-primary-500/40"
        }`}
      >
        {label}
        {activeCount > 0 && (
          <span className="w-4 h-4 rounded-full bg-primary-600 text-[9px] text-white flex items-center justify-center font-semibold">
            {activeCount}
          </span>
        )}
        <svg className={`w-3 h-3 transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 min-w-[160px] bg-surface-dark border border-border-dark rounded-lg shadow-xl shadow-black/40 z-30 py-1 animate-fade-in">
          {children}
        </div>
      )}
    </div>
  );
}

function DropdownCheckbox({
  label,
  color,
  checked,
  onChange,
}: {
  label: string;
  color: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      onClick={onChange}
      className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-surface-card/40 transition-colors text-left"
    >
      <div
        className={`w-3 h-3 rounded border flex items-center justify-center transition-all ${
          checked ? `${color} border-transparent` : "border-border-dark"
        }`}
      >
        {checked && (
          <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      <span className={checked ? "text-white" : "text-primary-200/70"}>{label}</span>
    </button>
  );
}

function TogglePill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded-full text-[10px] font-medium border transition-all ${
        active
          ? "bg-primary-700/40 border-primary-600/50 text-primary-200"
          : "border-border-dark/50 text-primary-300/40 hover:text-primary-200 hover:border-primary-500/30"
      }`}
    >
      {label}
    </button>
  );
}
