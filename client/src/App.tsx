import { useState } from "react";
import { type SortingState } from "@tanstack/react-table";
import Header from "./components/Header";
import NavigationSidebar from "./components/NavigationSidebar";
import FilterBar from "./components/FilterBar";
import DataTable from "./components/DataTable";
import DetailPanel from "./components/DetailPanel";
import Reports from "./components/Reports";
import { useActionItems } from "./hooks/useActionItems";
import type { ActionItem, ActionItemFilters } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<"home" | "reports">("home");
  const [filters, setFilters] = useState<ActionItemFilters>({
    page: 1,
    pageSize: 25,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [selectedItem, setSelectedItem] = useState<ActionItem | null>(null);

  const { data, isLoading, error } = useActionItems(filters);

  function handleSortingChange(newSorting: SortingState) {
    setSorting(newSorting);
    if (newSorting.length > 0) {
      setFilters((prev) => ({
        ...prev,
        sortBy: newSorting[0].id,
        sortOrder: newSorting[0].desc ? "desc" : "asc",
        page: 1,
      }));
    }
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-surface-darker">
      <div className="fixed top-0 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-bl from-primary-900/20 via-purple-900/10 to-transparent blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-pink-900/10 via-primary-900/5 to-transparent blur-3xl pointer-events-none" />

      <Header />

      <div className="flex flex-1 min-h-0 relative">
        <NavigationSidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {activeTab === "home" ? (
          <main className="flex-1 flex flex-col min-w-0">
            <div className="flex items-center justify-between px-4 py-2 border-b border-border-dark bg-surface-darker/80">
              <div className="flex items-center gap-3">
                <h2 className="text-xs font-semibold text-primary-200">
                  Action Items
                </h2>
                {data?.pagination && (
                  <span className="text-[10px] text-primary-300/40 tabular-nums">
                    {data.pagination.total} items
                  </span>
                )}
                {isLoading && (
                  <div className="w-3 h-3 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
                )}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={filters.pageSize || 25}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      pageSize: Number(e.target.value),
                      page: 1,
                    })
                  }
                  className="bg-surface-card border border-border-dark rounded-md px-2 py-1 text-[10px] text-primary-200 focus:outline-none focus:border-primary-600"
                >
                  <option value={10}>10 / page</option>
                  <option value={25}>25 / page</option>
                  <option value={50}>50 / page</option>
                  <option value={100}>100 / page</option>
                </select>
              </div>
            </div>

            <FilterBar filters={filters} onFiltersChange={setFilters} />

            {error && (
              <div className="mx-4 mt-3 px-4 py-3 rounded-lg bg-quality-error/10 border border-quality-error/20 text-quality-error text-xs">
                Failed to load data: {error.message}
              </div>
            )}

            <DataTable
              data={data?.data || []}
              sorting={sorting}
              onSortingChange={handleSortingChange}
              onRowClick={setSelectedItem}
              filters={filters}
              onFiltersChange={setFilters}
              pagination={data?.pagination || null}
            />
          </main>
        ) : (
          <Reports />
        )}
      </div>

      {selectedItem && (
        <DetailPanel
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
}
