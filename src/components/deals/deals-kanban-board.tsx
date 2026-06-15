"use client";

import { useMemo } from "react";
import type { Deal, DealStatus } from "@/types";
import { DEAL_FUNNEL_COLUMNS, type DealFunnelColumn } from "@/config/deals-funnel";
import { formatCurrency } from "@/lib/format";
import { DealKanbanCard } from "@/components/deals/deal-kanban-card";
import { cn } from "@/lib/utils";

interface DealsKanbanBoardProps {
  deals: Deal[];
  columns?: DealFunnelColumn[];
  className?: string;
  fromDeals?: boolean;
}

function columnStats(items: Deal[]) {
  const total = items.reduce((sum, d) => sum + (d.budgetCalculated && d.budget ? d.budget : 0), 0);
  return { count: items.length, total };
}

export function DealsKanbanBoard({
  deals,
  columns = DEAL_FUNNEL_COLUMNS,
  className,
  fromDeals = false,
}: DealsKanbanBoardProps) {
  const byStatus = useMemo(() => {
    const map = Object.fromEntries(
      columns.map((col) => [col.id, [] as Deal[]])
    ) as Record<DealStatus, Deal[]>;

    for (const deal of deals) {
      if (map[deal.status]) {
        map[deal.status].push(deal);
      }
    }

    return map;
  }, [deals, columns]);

  return (
    <div className={cn("flex gap-3 overflow-x-auto pb-2", className)}>
      {columns.map((column) => {
        const items = byStatus[column.id] ?? [];
        const { count, total } = columnStats(items);
        const isNegative = column.tone === "negative";

        return (
          <div
            key={column.id}
            className="flex w-[272px] shrink-0 flex-col gap-2 rounded-[var(--radius-control)] bg-[color-mix(in_srgb,var(--base-blue)_80%,transparent)] p-2"
          >
            <div className="px-1 pb-1 pt-0.5">
              <div
                className={cn(
                  "mb-2.5 h-1 w-10 rounded-full",
                  isNegative ? "bg-[var(--error)]" : "bg-[var(--accent-blue)]"
                )}
              />
              <p className="text-[11px] font-semibold uppercase leading-tight tracking-wide text-[var(--text-primary)]">
                {column.label}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                {count} {count === 1 ? "сделка" : count < 5 ? "сделки" : "сделок"}
                {total > 0 && `: ${formatCurrency(total)}`}
              </p>
            </div>

            <div className="flex flex-1 flex-col gap-2">
              {items.length === 0 && (
                <p className="px-1 py-6 text-center text-xs text-[var(--text-muted)]">Нет сделок</p>
              )}

              {items.map((deal) => (
                <DealKanbanCard key={deal.id} deal={deal} fromDeals={fromDeals} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
