import { useState } from "react";
import type { ActionItem } from "../types";
import {
  useUpdateActionItemStatus,
  useUpdateActionItem,
} from "../hooks/useActionItems";
import { useAuditLog } from "../hooks/useData";

interface DetailPanelProps {
  item: ActionItem;
  onClose: () => void;
}

const STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["IN_PROGRESS", "ESCALATED", "DISMISSED"],
  IN_PROGRESS: ["RESOLVED", "ESCALATED", "PENDING"],
  RESOLVED: ["PENDING"],
  ESCALATED: ["IN_PROGRESS", "RESOLVED", "DISMISSED"],
  DISMISSED: ["PENDING"],
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-status-pending hover:bg-status-pending/80",
  IN_PROGRESS: "bg-status-in-progress hover:bg-status-in-progress/80",
  RESOLVED: "bg-status-resolved hover:bg-status-resolved/80",
  ESCALATED: "bg-status-escalated hover:bg-status-escalated/80",
  DISMISSED: "bg-status-dismissed hover:bg-status-dismissed/80",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  ESCALATED: "Escalated",
  DISMISSED: "Dismissed",
};

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function DetailPanel({ item, onClose }: DetailPanelProps) {
  const updateStatus = useUpdateActionItemStatus();
  const updateItem = useUpdateActionItem();
  const { data: auditLogs } = useAuditLog("ActionItem", item.id);

  const [notes, setNotes] = useState(item.resolutionNotes || "");
  const [editingAssignee, setEditingAssignee] = useState(false);
  const [assigneeInput, setAssigneeInput] = useState(item.assignee || "");

  const availableTransitions = STATUS_TRANSITIONS[item.status] || [];

  function handleStatusChange(newStatus: string) {
    updateStatus.mutate({
      id: item.id,
      status: newStatus,
      performedBy: "Compliance Officer",
      resolutionNotes:
        newStatus === "RESOLVED" && notes ? notes : undefined,
    });
  }

  function handleSaveAssignee() {
    updateItem.mutate({
      id: item.id,
      assignee: assigneeInput || null,
      performedBy: "Compliance Officer",
    });
    setEditingAssignee(false);
  }

  function handleSaveNotes() {
    updateItem.mutate({
      id: item.id,
      resolutionNotes: notes || null,
      performedBy: "Compliance Officer",
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="flex-1 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="w-[480px] bg-surface-darker border-l border-border-dark overflow-y-auto animate-slide-in">
        <div className="sticky top-0 z-10 glass-panel border-b border-border-dark px-5 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  {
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
                  }[item.status] || ""
                }`}
              >
                {STATUS_LABELS[item.status]}
              </span>
              {item.dataQuality?.status !== "CLEAN" && (
                <span
                  className={`text-[10px] font-medium ${
                    item.dataQuality?.status === "ERROR"
                      ? "text-quality-error"
                      : "text-quality-warning"
                  }`}
                >
                  {item.dataQuality?.status === "ERROR"
                    ? "⚠ Data Issue"
                    : "⚠ Warning"}
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-md hover:bg-surface-card flex items-center justify-center text-primary-300/50 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
          <h2 className="text-sm font-semibold text-white mt-2 leading-tight">
            {item.title}
          </h2>
        </div>

        <div className="px-5 py-4 space-y-5">
          {item.dataQuality &&
            item.dataQuality.flags.length > 0 && (
              <div className="space-y-1.5">
                <SectionLabel>Data Quality Flags</SectionLabel>
                {item.dataQuality.flags.map((flag, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2 px-3 py-2 rounded-lg border text-xs ${
                      flag.severity === "ERROR"
                        ? "bg-quality-error/10 border-quality-error/20 text-quality-error"
                        : "bg-quality-warning/10 border-quality-warning/20 text-quality-warning"
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {flag.severity === "ERROR" ? "✗" : "⚠"}
                    </span>
                    <div>
                      <div className="font-semibold text-[10px] uppercase tracking-wider">
                        {flag.reason.replace(/_/g, " ")}
                      </div>
                      <div className="mt-0.5 opacity-80">
                        {flag.message}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          <div>
            <SectionLabel>Change Status</SectionLabel>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {availableTransitions.map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  disabled={updateStatus.isPending}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium text-white transition-all ${STATUS_COLORS[status]} disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {updateStatus.isPending ? "..." : STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <SectionLabel>Assignee</SectionLabel>
            {editingAssignee ? (
              <div className="flex gap-1.5 mt-1">
                <input
                  type="text"
                  value={assigneeInput}
                  onChange={(e) => setAssigneeInput(e.target.value)}
                  className="flex-1 bg-surface-darker border border-border-dark rounded-md px-2 py-1.5 text-xs text-white focus:outline-none focus:border-primary-600"
                  placeholder="Enter name..."
                  autoFocus
                />
                <button
                  onClick={handleSaveAssignee}
                  className="px-2 py-1.5 bg-primary-700 hover:bg-primary-600 rounded-md text-xs text-white transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={() => setEditingAssignee(false)}
                  className="px-2 py-1.5 bg-surface-card hover:bg-surface-card-hover rounded-md text-xs text-primary-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div
                className="flex items-center gap-2 mt-1 px-2 py-1.5 rounded-md hover:bg-surface-card/30 cursor-pointer transition-colors"
                onClick={() => setEditingAssignee(true)}
              >
                <span className="text-xs text-primary-200">
                  {item.assignee || (
                    <span className="text-quality-warning/70 italic">
                      Unassigned — click to assign
                    </span>
                  )}
                </span>
                <span className="text-primary-300/30 text-[10px]">✎</span>
              </div>
            )}
          </div>

          <div>
            <SectionLabel>Details</SectionLabel>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-1">
              <DetailField label="Priority" value={item.priority} />
              <DetailField
                label="Due Date"
                value={formatDate(item.dueDate)}
              />
              <DetailField
                label="Created"
                value={formatDate(item.createdAt)}
              />
              <DetailField
                label="Completed"
                value={formatDate(item.completedDate)}
              />
            </div>
          </div>

          {item.description && (
            <div>
              <SectionLabel>Description</SectionLabel>
              <p className="text-xs text-primary-200/70 mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>
          )}

          {item.directive && (
            <div>
              <SectionLabel>Parent Directive</SectionLabel>
              <div className="mt-1 p-3 rounded-lg bg-surface-card/30 border border-border-dark/50">
                <div className="text-xs text-white font-medium">
                  {item.directive.title}
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary-700/30 text-primary-300">
                    {item.directive.authority?.abbreviation}
                  </span>
                  <span className="text-[10px] text-primary-300/50">
                    {item.directive.referenceNumber}
                  </span>
                  <span className="text-[10px] text-primary-300/50">
                    · {item.directive.category.replace(/_/g, " ")}
                  </span>
                </div>
                {item.directive.description && (
                  <p className="text-[10px] text-primary-300/40 mt-1.5 leading-relaxed line-clamp-3">
                    {item.directive.description}
                  </p>
                )}
              </div>
            </div>
          )}

          <div>
            <SectionLabel>Resolution Notes</SectionLabel>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full mt-1 bg-surface-darker border border-border-dark rounded-lg px-3 py-2 text-xs text-white placeholder:text-primary-300/30 focus:outline-none focus:border-primary-600 resize-none transition-colors"
              placeholder="Add resolution notes..."
            />
            {notes !== (item.resolutionNotes || "") && (
              <button
                onClick={handleSaveNotes}
                className="mt-1 px-3 py-1 bg-primary-700 hover:bg-primary-600 rounded-md text-xs text-white transition-colors"
              >
                Save Notes
              </button>
            )}
          </div>

          <div>
            <SectionLabel>Audit Trail</SectionLabel>
            <div className="mt-1 space-y-0">
              {auditLogs && auditLogs.length > 0 ? (
                auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-2 py-1.5 border-l-2 border-border-dark pl-3 ml-1"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] text-primary-300/50">
                        {formatDateTime(log.timestamp)}
                      </div>
                      <div className="text-xs text-primary-200/80 mt-0.5">
                        <span className="font-medium">
                          {log.performedBy}
                        </span>{" "}
                        changed{" "}
                        <span className="text-primary-400">{log.field}</span>{" "}
                        {log.oldValue && (
                          <>
                            from{" "}
                            <span className="line-through text-primary-300/40">
                              {log.oldValue}
                            </span>{" "}
                          </>
                        )}
                        to{" "}
                        <span className="font-medium text-white">
                          {log.newValue}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-[10px] text-primary-300/30 italic py-2">
                  No changes recorded yet
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-[10px] uppercase tracking-wider text-primary-300/50 font-semibold">
      {children}
    </h3>
  );
}

function DetailField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <div className="text-[10px] text-primary-300/40">{label}</div>
      <div className="text-xs text-primary-200/80">{value}</div>
    </div>
  );
}
