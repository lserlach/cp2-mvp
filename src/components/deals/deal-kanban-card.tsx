"use client";

import Link from "next/link";
import type { Deal } from "@/types";
import { DealCardTitles } from "@/components/deals/deal-card-titles";
import { formatDate, getDealKanbanTaskStatus } from "@/lib/format";
import { cn } from "@/lib/utils";

interface DealKanbanCardProps {
  deal: Deal;
  fromDeals?: boolean;
}

export function DealKanbanCard({ deal, fromDeals = false }: DealKanbanCardProps) {
  const taskStatus = getDealKanbanTaskStatus(deal);
  const dealHref = fromDeals ? `/deals/${deal.id}?from=deals` : `/deals/${deal.id}`;

  return (
    <Link
      href={dealHref}
      className="block rounded-[var(--radius-control)] bg-white p-3 transition-shadow hover:shadow-[var(--shadow-task-card)]"
    >
      <div className="flex items-start justify-between gap-2">
        <DealCardTitles deal={deal} className="flex-1" />
        <span className="shrink-0 text-[11px] text-[var(--text-secondary)]">
          {formatDate(deal.createdAt)}
        </span>
      </div>

      {deal.phone && (
        <p className="mt-2 text-xs text-[var(--text-secondary)]">{deal.phone}</p>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {deal.hasUnreadMessage && (
            <span className="size-2 shrink-0 rounded-full bg-[var(--accent-blue)]" title="Непрочитанное сообщение" />
          )}
          {taskStatus.tone === "overdue" && (
            <span className="size-2 shrink-0 rounded-full bg-[var(--error)]" title="Просрочена задача" />
          )}
        </div>
        <span
          className={cn(
            "ml-auto text-[11px] font-medium",
            taskStatus.tone === "none" && "text-[var(--warning)]",
            taskStatus.tone === "overdue" && "text-[var(--error)]",
            (taskStatus.tone === "today" || taskStatus.tone === "tomorrow") &&
              "text-[var(--text-secondary)]"
          )}
        >
          {taskStatus.label}
        </span>
      </div>
    </Link>
  );
}
