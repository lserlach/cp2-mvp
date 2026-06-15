"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { Deal } from "@/types";
import { ACTIVE_DEAL_FUNNEL_COLUMNS, isActiveDealStatus } from "@/config/deals-funnel";
import { DealsKanbanBoard } from "@/components/deals/deals-kanban-board";

export function ActiveDealsKanban({ deals }: { deals: Deal[] }) {
  const activeDeals = useMemo(
    () => deals.filter((d) => isActiveDealStatus(d.status)),
    [deals]
  );

  return (
    <div className="app-panel overflow-hidden p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Активные сделки</h3>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            {activeDeals.length}{" "}
            {activeDeals.length === 1 ? "сделка" : activeDeals.length < 5 ? "сделки" : "сделок"} в работе
          </p>
        </div>
        <Link href="/deals" className="shrink-0 text-sm text-[var(--accent-blue)] hover:underline">
          Все сделки
        </Link>
      </div>

      {activeDeals.length === 0 ? (
        <p className="py-10 text-center text-sm text-[var(--text-secondary)]">Нет активных сделок</p>
      ) : (
        <DealsKanbanBoard
          deals={activeDeals}
          columns={ACTIVE_DEAL_FUNNEL_COLUMNS}
        />
      )}
    </div>
  );
}
