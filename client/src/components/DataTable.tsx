import { useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import type { ActionItem, ActionItemFilters } from "../types";

interface DataTableProps {
  data: ActionItem[];
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onRowClick: (item: ActionItem) => void;
  filters: ActionItemFilters;
  onFiltersChange: (filters: ActionItemFilters) => void;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  } | null;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "2-digit",
  });
}

function isOverdue(item: ActionItem): boolean {
  if (!item.dueDate) return false;
  return (
    new Date(item.dueDate) < new Date() &&
    (item.status === "PENDING" || item.status === "IN_PROGRESS")
  );
}

export default function DataTable({
  data,
  sorting,
  onSortingChange,
  onRowClick,
  filters,
  onFiltersChange,
  pagination,
}: DataTableProps) {
  const columns = useMemo<ColumnDef<ActionItem>[]>(
    () => [
      {
        accessorKey: "priority",
        header: "PRI",
        size: 60,
        cell: ({ getValue }) => {
          const priority = getValue() as string;
          const colors: Record<string, string> = {
            CRITICAL:
              "bg-priority-critical/20 text-priority-critical border-priority-critical/30",
            HIGH: "bg-priority-high/20 text-priority-high border-priority-high/30",
            MEDIUM:
              "bg-priority-medium/20 text-priority-medium border-priority-medium/30",
            LOW: "bg-priority-low/20 text-priority-low border-priority-low/30",
          };
          const labels: Record<string, string> = {
            CRITICAL: "CRIT",
            HIGH: "HIGH",
            MEDIUM: "MED",
            LOW: "LOW",
          };
          return (
            <span
              className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold border ${colors[priority] || ""}`}
            >
              {labels[priority] || priority}
            </span>
          );
        },
      },
      {
        accessorKey: "title",
        header: "Action Item",
        size: 280,
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="min-w-0">
              <div className="text-xs text-white truncate font-medium">
                {item.title}
              </div>
              <div className="text-[10px] text-primary-300/50 truncate mt-0.5">
                {item.directive?.authority?.abbreviation} ·{" "}
                {item.directive?.referenceNumber || "No ref"}
              </div>
            </div>
          );
        },
      },
      {
        id: "directive",
        header: "Directive",
        size: 200,
        cell: ({ row }) => {
          const dir = row.original.directive;
          if (!dir) return <span className="text-primary-300/30">—</span>;
          return (
            <div className="min-w-0">
              <div className="text-xs text-primary-200/80 truncate">
                {dir.title}
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <span
                  className={`inline-block w-1.5 h-1.5 rounded-full ${
                    dir.status === "ACTIVE"
                      ? "bg-status-resolved"
                      : dir.status === "WITHDRAWN"
                        ? "bg-status-escalated"
                        : dir.status === "EXPIRED"
                          ? "bg-status-dismissed"
                          : "bg-status-pending"
                  }`}
                />
                <span className="text-[10px] text-primary-300/40">
                  {dir.status}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        size: 100,
        cell: ({ getValue }) => {
          const status = getValue() as string;
          const colors: Record<string, string> = {
            PENDING:
              "bg-status-pending/15 text-status-pending border-status-pending/30",
            IN_PROGRESS:
              "bg-status-in-progress/15 text-status-in-progress border-status-in-progress/30",
            RESOLVED:
              "bg-status-resolved/15 text-status-resolved border-status-resolved/30",
            ESCALATED:
              "bg-status-escalated/15 text-status-escalated border-status-escalated/30",
            DISMISSED:
              "bg-status-dismissed/15 text-status-dismissed border-status-dismissed/30",
          };
          const labels: Record<string, string> = {
            PENDING: "Pending",
            IN_PROGRESS: "In Progress",
            RESOLVED: "Resolved",
            ESCALATED: "Escalated",
            DISMISSED: "Dismissed",
          };
          return (
            <span
              className={`inline-block px-3 py-0.5 rounded-full text-[10px] font-medium border ${colors[status] || ""}`}
            >
              {labels[status] || status}
            </span>
          );
        },
      },
      {
        accessorKey: "assignee",
        header: "Assignee",
        size: 120,
        cell: ({ getValue }) => {
          const assignee = getValue() as string | null;
          if (!assignee)
            return (
              <span className="text-[10px] text-primary-300/40">
                Unassigned
              </span>
            );
          return (
            <span className="text-xs text-primary-200/80">{assignee}</span>
          );
        },
      },
      {
        accessorKey: "dueDate",
        header: "Due Date",
        size: 90,
        cell: ({ row }) => {
          const item = row.original;
          const overdue = isOverdue(item);
          if (!item.dueDate)
            return (
              <span className="text-[10px] text-primary-300/30 italic">
                No date
              </span>
            );
          return (
            <span
              className={`text-xs tabular-nums ${
                overdue
                  ? "text-status-escalated font-semibold"
                  : "text-primary-200/70"
              }`}
            >
              {formatDate(item.dueDate)}
              {overdue && (
                <span className="ml-2 text-[10px]">⚠</span>
              )}
            </span>
          );
        },
      },
      {
        id: "quality",
        header: "Quality",
        size: 70,
        cell: ({ row }) => {
          const quality = row.original.dataQuality;
          if (!quality) return null;
          const icons: Record<string, { icon: string; color: string }> = {
            CLEAN: { icon: "✓", color: "text-quality-clean" },
            WARNING: { icon: "⚠", color: "text-quality-warning" },
            ERROR: { icon: "✗", color: "text-quality-error" },
          };
          const { icon, color } = icons[quality.status] || icons.CLEAN;
          return (
            <span
              className={`text-xs font-medium ${color}`}
              title={quality.flags.map((f) => f.message).join("\n")}
            >
              {icon}
            </span>
          );
        },
      },
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: (updater) => {
      const newSorting =
        typeof updater === "function" ? updater(sorting) : updater;
      onSortingChange(newSorting);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    manualSorting: true,
  });

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead className="sticky top-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="bg-surface-darker/95 backdrop-blur-sm">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-2 py-2 text-left text-[10px] uppercase tracking-wider text-primary-300/50 font-semibold border-b border-border-dark cursor-pointer select-none hover:text-primary-200 transition-colors"
                    style={{
                      width: header.getSize(),
                    }}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      {header.column.getIsSorted() === "asc" && (
                        <span className="text-primary-400">↑</span>
                      )}
                      {header.column.getIsSorted() === "desc" && (
                        <span className="text-primary-400">↓</span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => {
              const item = row.original;
              const hasIssue =
                item.flagged || item.dataQuality?.status !== "CLEAN";
              const overdue = isOverdue(item);

              return (
                <tr
                  key={row.id}
                  onClick={() => onRowClick(item)}
                  className={`
                    border-b border-border-dark/30 cursor-pointer transition-colors
                    ${
                      hasIssue
                        ? "bg-quality-error/[0.03] hover:bg-quality-error/[0.08]"
                        : overdue
                          ? "bg-status-escalated/[0.03] hover:bg-status-escalated/[0.08]"
                          : "hover:bg-surface-card/40"
                    }
                  `}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-2 py-2"
                      style={{ width: cell.column.getSize() }}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
            {data.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center text-primary-300/40 text-sm"
                >
                  No action items found. Try adjusting your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-2 border-t border-border-dark bg-surface-darker/50">
          <div className="text-[10px] text-primary-300/50">
            Showing {(pagination.page - 1) * pagination.pageSize + 1}–
            {Math.min(
              pagination.page * pagination.pageSize,
              pagination.total
            )}{" "}
            of {pagination.total}
          </div>
          <div className="flex items-center gap-1">
            <button
              disabled={pagination.page <= 1}
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  page: pagination.page - 1,
                })
              }
              className="px-2 py-1 text-xs rounded bg-surface-card border border-border-dark text-primary-200 hover:bg-surface-card-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              ← Prev
            </button>
            {Array.from(
              { length: Math.min(pagination.totalPages, 5) },
              (_, i) => {
                const start = Math.max(
                  1,
                  Math.min(
                    pagination.page - 2,
                    pagination.totalPages - 4
                  )
                );
                const pageNum = start + i;
                if (pageNum > pagination.totalPages) return null;
                return (
                  <button
                    key={pageNum}
                    onClick={() =>
                      onFiltersChange({ ...filters, page: pageNum })
                    }
                    className={`w-7 h-7 text-xs rounded transition-colors ${
                      pageNum === pagination.page
                        ? "bg-primary-700 text-white border border-primary-600"
                        : "bg-surface-card border border-border-dark text-primary-300 hover:bg-surface-card-hover"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              }
            )}
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  page: pagination.page + 1,
                })
              }
              className="px-2 py-1 text-xs rounded bg-surface-card border border-border-dark text-primary-200 hover:bg-surface-card-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
