import { useState } from "react";
import type { ActionItemFilters } from "../types";
import { useAuthorities } from "../hooks/useData";

interface FilterSidebarProps {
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

export default function FilterSidebar({
  filters,
  onFiltersChange,
}: FilterSidebarProps) {
  const { data: authorities } = useAuthorities();
  const [searchInput, setSearchInput] = useState(filters.search || "");

  const selectedStatuses = filters.status?.split(",").filter(Boolean) || [];
  const selectedPriorities = filters.priority?.split(",").filter(Boolean) || [];

  function toggleArrayFilter(
    key: "status" | "priority",
    value: string,
    current: string[]
  ) {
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
    onFiltersChange({
      ...filters,
      search: searchInput || undefined,
      page: 1,
    });
  }

  function clearAll() {
    setSearchInput("");
    onFiltersChange({ page: 1, pageSize: filters.pageSize });
  }

  const hasActiveFilters =
    filters.status ||
    filters.priority ||
    filters.authorityId ||
    filters.flagged ||
    filters.search ||
    filters.overdue;

  return (
    <aside className="w-56 shrink-0 glass-panel border-r border-border-dark overflow-y-auto">
      <div className="p-3">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-primary-300">
            Filters
          </h2>
          {hasActiveFilters && (
            <button
              onClick={clearAll}
              className="text-[10px] text-primary-400 hover:text-primary-200 transition-colors"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="mb-4">
          <label className="block text-[10px] uppercase tracking-wider text-primary-300/60 mb-1">
            Search
          </label>
          <div className="flex gap-1">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search items..."
              className="flex-1 bg-surface-darker border border-border-dark rounded-md px-2 py-1.5 text-xs text-white placeholder:text-primary-300/30 focus:outline-none focus:border-primary-600 transition-colors"
            />
            <button
              onClick={handleSearch}
              className="px-2 py-1.5 bg-primary-700 hover:bg-primary-600 rounded-md text-xs text-white transition-colors"
            >
              ⏎
            </button>
          </div>
        </div>

        <FilterSection title="Status">
          {STATUS_OPTIONS.map((opt) => (
            <FilterCheckbox
              key={opt.value}
              label={opt.label}
              color={opt.color}
              checked={selectedStatuses.includes(opt.value)}
              onChange={() =>
                toggleArrayFilter("status", opt.value, selectedStatuses)
              }
            />
          ))}
        </FilterSection>

        <FilterSection title="Priority">
          {PRIORITY_OPTIONS.map((opt) => (
            <FilterCheckbox
              key={opt.value}
              label={opt.label}
              color={opt.color}
              checked={selectedPriorities.includes(opt.value)}
              onChange={() =>
                toggleArrayFilter("priority", opt.value, selectedPriorities)
              }
            />
          ))}
        </FilterSection>

        <FilterSection title="Authority">
          <select
            value={filters.authorityId || ""}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                authorityId: e.target.value || undefined,
                page: 1,
              })
            }
            className="w-full bg-surface-darker border border-border-dark rounded-md px-2 py-1.5 text-xs text-white focus:outline-none focus:border-primary-600 transition-colors"
          >
            <option value="">All authorities</option>
            {authorities?.map((auth) => (
              <option key={auth.id} value={auth.id}>
                {auth.abbreviation} — {auth.country}
              </option>
            ))}
          </select>
        </FilterSection>

        <FilterSection title="Quick Filters">
          <FilterCheckbox
            label="Flagged Only"
            color="bg-quality-warning"
            checked={filters.flagged === "true"}
            onChange={() =>
              onFiltersChange({
                ...filters,
                flagged:
                  filters.flagged === "true" ? undefined : "true",
                page: 1,
              })
            }
          />
          <FilterCheckbox
            label="Overdue Only"
            color="bg-status-escalated"
            checked={filters.overdue === "true"}
            onChange={() =>
              onFiltersChange({
                ...filters,
                overdue:
                  filters.overdue === "true" ? undefined : "true",
                page: 1,
              })
            }
          />
        </FilterSection>
      </div>
    </aside>
  );
}


function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <h3 className="text-[10px] uppercase tracking-wider text-primary-300/60 mb-1.5">
        {title}
      </h3>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function FilterCheckbox({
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
    <label
      onClick={onChange}
      className="flex items-center gap-2 px-2 py-1 rounded cursor-pointer hover:bg-surface-card/30 transition-colors group"
    >
      <div
        className={`w-3 h-3 rounded border flex items-center justify-center transition-all ${
          checked
            ? `${color} border-transparent`
            : "border-border-dark group-hover:border-primary-500"
        }`}
      >
        {checked && (
          <svg
            className="w-2 h-2 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </div>
      <span className="text-xs text-primary-200/80 group-hover:text-white transition-colors">
        {label}
      </span>
    </label>
  );
}
