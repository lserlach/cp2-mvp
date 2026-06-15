"use client";

import { useMemo } from "react";
import { ListChecks, ListPlus } from "@phosphor-icons/react";
import type { Deal } from "@/types";
import { useTasksStore } from "@/stores/tasks-store";
import { DealTaskItem } from "@/components/deals/deal-task-item";
import { DealCreateTaskForm } from "@/components/deals/deal-create-task-form";
import { pluralTasks } from "@/lib/format";
import { cn } from "@/lib/utils";

interface DealTasksPanelProps {
  deal: Deal;
  variant?: "sidebar" | "chat";
  className?: string;
}

export function DealTasksPanel({
  deal,
  variant = "chat",
  className,
}: DealTasksPanelProps) {
  const allTasks = useTasksStore((s) => s.tasks);

  const activeTasks = useMemo(
    () =>
      allTasks
        .filter(
          (task) =>
            task.dealId === deal.id && (task.status === "pending" || task.status === "in_progress")
        )
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [allTasks, deal.id]
  );

  const visibleTasks = variant === "sidebar" ? activeTasks.slice(0, 4) : activeTasks;
  const hiddenCount = variant === "sidebar" ? Math.max(activeTasks.length - visibleTasks.length, 0) : 0;

  return (
    <section className={cn("flex min-h-0 flex-col", className)}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ListChecks size={18} className="text-[var(--accent-blue)]" />
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Активные задачи</h3>
            <p className="text-xs text-[var(--text-secondary)]">{pluralTasks(activeTasks.length)}</p>
          </div>
        </div>
      </div>

      <div className={cn("space-y-2", variant === "chat" && "min-h-0 flex-1 overflow-y-auto")}>
        {visibleTasks.length === 0 ? (
          <div className="flex gap-2.5 rounded-[var(--radius-control)] bg-[var(--warning-bg)] px-3 py-4">
            <ListPlus size={20} weight="fill" className="mt-0.5 shrink-0 text-[var(--warning)]" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-[var(--warning)]">Нет активных задач по сделке</p>
              <p className="mt-1 text-xs leading-snug text-[var(--warning)]/85">
                {variant === "chat"
                  ? "Добавьте первую задачу в форме ниже"
                  : "Добавьте задачу, чтобы не потерять следующий шаг"}
              </p>
            </div>
          </div>
        ) : (
          visibleTasks.map((task) => <DealTaskItem key={task.id} task={task} compact={variant === "sidebar"} />)
        )}

        {hiddenCount > 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">Ещё {pluralTasks(hiddenCount)}</p>
        ) : null}
      </div>

      {variant === "chat" ? (
        <div className="mt-3 shrink-0 border-t border-[var(--border-custom)]/60 pt-3">
          <DealCreateTaskForm deal={deal} />
        </div>
      ) : null}
    </section>
  );
}
