import { useStats } from "../hooks/useStats";

export default function Reports() {
  const { data: stats, isLoading } = useStats();

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statusData = [
    { label: "Pending", value: stats?.actionItems.byStatus.pending ?? 0, color: "bg-status-pending" },
    { label: "In Progress", value: stats?.actionItems.byStatus.inProgress ?? 0, color: "bg-status-in-progress" },
    { label: "Resolved", value: stats?.actionItems.byStatus.resolved ?? 0, color: "bg-status-resolved" },
    { label: "Escalated", value: stats?.actionItems.byStatus.escalated ?? 0, color: "bg-status-escalated" },
  ];

  const total = stats?.actionItems.total ?? 1;

  const summaryCards = [
    { label: "Total Action Items", value: stats?.actionItems.total ?? 0, icon: "📋" },
    { label: "Total Directives", value: stats?.directives.total ?? 0, icon: "📄" },
    { label: "Regulatory Authorities", value: stats?.authorities.total ?? 0, icon: "🏛️" },
    { label: "Flagged Items", value: stats?.actionItems.flagged ?? 0, icon: "⚠️" },
    { label: "Critical Items", value: stats?.actionItems.critical ?? 0, icon: "🔴" },
    { label: "Overdue Items", value: stats?.actionItems.overdue ?? 0, icon: "⏰" },
  ];

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-white">Compliance Reports</h2>
          <p className="text-xs text-primary-300/50 mt-1">
            Overview of regulatory compliance posture and action item distribution
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className="glass-panel rounded-xl p-4 border border-border-dark hover:border-primary-700/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="text-xl">{card.icon}</div>
                <div>
                  <div className="text-2xl font-bold text-white tabular-nums">
                    {card.value}
                  </div>
                  <div className="text-[10px] text-primary-300/50 uppercase tracking-wider">
                    {card.label}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="glass-panel rounded-xl p-5 border border-border-dark mb-6">
          <h3 className="text-sm font-semibold text-primary-200 mb-4">
            Action Items by Status
          </h3>

          <div className="flex items-end gap-3 h-40 mb-4">
            {statusData.map((item) => {
              const percentage = total > 0 ? (item.value / total) * 100 : 0;
              return (
                <div key={item.label} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs font-semibold text-white tabular-nums">
                    {item.value}
                  </span>
                  <div className="w-full flex flex-col justify-end h-28">
                    <div
                      className={`${item.color} rounded-t-md transition-all duration-500 w-full`}
                      style={{ height: `${Math.max(percentage, 4)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-primary-300/50 text-center">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex h-3 rounded-full overflow-hidden bg-surface-darker">
            {statusData.map((item) => {
              const percentage = total > 0 ? (item.value / total) * 100 : 0;
              return (
                <div
                  key={item.label}
                  className={`${item.color} transition-all duration-500`}
                  style={{ width: `${percentage}%` }}
                  title={`${item.label}: ${item.value} (${percentage.toFixed(1)}%)`}
                />
              );
            })}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 border border-border-dark">
          <h3 className="text-sm font-semibold text-primary-200 mb-4">
            Data Quality Summary
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-quality-error/10 border border-quality-error/20">
              <div className="text-quality-error text-2xl font-bold tabular-nums">
                {stats?.actionItems.flagged ?? 0}
              </div>
              <div>
                <div className="text-xs text-quality-error font-medium">Flagged Items</div>
                <div className="text-[10px] text-quality-error/60">
                  Items with data quality issues requiring attention
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-quality-clean/10 border border-quality-clean/20">
              <div className="text-quality-clean text-2xl font-bold tabular-nums">
                {(stats?.actionItems.total ?? 0) - (stats?.actionItems.flagged ?? 0)}
              </div>
              <div>
                <div className="text-xs text-quality-clean font-medium">Clean Items</div>
                <div className="text-[10px] text-quality-clean/60">
                  Items passing all data quality checks
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
