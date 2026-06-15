"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Task } from "@/types";
import { DEMO_REFERENCE_DATE } from "@/config/demo-date";
import { isOverdue, pluralTasks } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TasksCallCalendar } from "@/components/dashboard/tasks-call-calendar";
import { TaskCard } from "@/components/dashboard/task-card";
import { DealDetailOverlay } from "@/components/deals/deal-detail-overlay";

const DEMO_TODAY = DEMO_REFERENCE_DATE;

const tasksPanelColumnClass =
  "rounded-[var(--radius-control)] bg-[color-mix(in_srgb,var(--base-blue)_80%,transparent)] p-2";

const INITIAL_VISIBLE = 6;
/** Shared body height for task columns and call calendar */
const TASKS_PANEL_COLUMNS_HEIGHT_PX = 576;
const DEFAULT_CALENDAR_WIDTH_PX = 420;
const MIN_CALENDAR_WIDTH_PX = 280;
const MIN_TASKS_AREA_WIDTH_PX = 320;

function CalendarResizeHandle({ onResizeStart }: { onResizeStart: () => void }) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Изменить ширину календаря"
      onMouseDown={(event) => {
        event.preventDefault();
        onResizeStart();
      }}
      className="group relative mx-1 flex w-3 shrink-0 cursor-col-resize items-stretch justify-center"
    >
      <div className="w-px bg-[var(--border-custom)] transition-colors group-hover:bg-[var(--accent-blue)]/50" />
    </div>
  );
}

function TaskColumn({
  title,
  count,
  accent,
  tasks,
  emptyText,
  onDealOpen,
  className,
}: {
  title: string;
  count: number;
  accent: "red" | "green";
  tasks: Task[];
  emptyText: string;
  onDealOpen: (dealId: string) => void;
  className?: string;
}) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const shown = tasks.slice(0, visibleCount);
  const hasMore = tasks.length > visibleCount;

  return (
    <div className={cn("flex h-full min-h-0 min-w-0 flex-col", tasksPanelColumnClass, className)}>
      <div className="shrink-0 px-0.5 pb-2">
        <div
          className={cn(
            "mb-2.5 h-1 w-10 rounded-full",
            accent === "red" ? "bg-[var(--error)]" : "bg-[var(--accent-blue)]"
          )}
        />
        <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">
          {title}
        </h3>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{pluralTasks(count)}</p>
      </div>

      <div className="mt-2 min-h-0 flex-1 overflow-y-auto py-2">
        {tasks.length === 0 && (
          <p className="py-4 text-center text-[10px] text-[var(--text-secondary)]">{emptyText}</p>
        )}
        <div className="flex flex-col gap-2">
          {shown.map((task) => (
            <div key={task.id} className="task-card-shell">
              <TaskCard task={task} onDealOpen={onDealOpen} />
            </div>
          ))}
        </div>
      </div>

      {hasMore && (
        <div className="shrink-0 pt-1">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + INITIAL_VISIBLE)}
            className="mt-1 w-full rounded-[var(--radius-control)] bg-[color-mix(in_srgb,var(--accent-blue-muted)_40%,var(--base-blue))] py-2.5 text-xs font-medium text-[var(--accent-blue)] transition-colors hover:bg-[color-mix(in_srgb,var(--accent-blue-muted)_60%,var(--base-blue))]"
          >
            Показать еще
          </button>
        </div>
      )}
    </div>
  );
}

export function TasksPanel({ tasks }: { tasks: Task[] }) {
  const active = tasks.filter((t) => t.status !== "completed" && t.status !== "cancelled");

  const overdueTasks = active
    .filter((t) => isOverdue(t.dueDate))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const todayTasks = active
    .filter((t) => t.dueDate.startsWith(DEMO_TODAY))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const hasOverdue = overdueTasks.length > 0;
  const containerRef = useRef<HTMLDivElement>(null);
  const [calendarWidth, setCalendarWidth] = useState(DEFAULT_CALENDAR_WIDTH_PX);
  const [isResizing, setIsResizing] = useState(false);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);

  const handleDealOpen = useCallback((dealId: string) => {
    setSelectedDealId(dealId);
  }, []);

  const handleDealClose = useCallback(() => {
    setSelectedDealId(null);
  }, []);

  const handleResizeStart = useCallback(() => {
    setIsResizing(true);
  }, []);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (event: MouseEvent) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const nextWidth = rect.right - event.clientX;
      const maxWidth = rect.width - MIN_TASKS_AREA_WIDTH_PX;
      setCalendarWidth(Math.min(Math.max(nextWidth, MIN_CALENDAR_WIDTH_PX), maxWidth));
    };

    const handleMouseUp = () => setIsResizing(false);

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing]);

  return (
    <>
      <div className="app-panel tasks-panel p-4">
      <div
        ref={containerRef}
        className={cn("flex min-w-0", isResizing && "select-none")}
        style={{ height: TASKS_PANEL_COLUMNS_HEIGHT_PX }}
      >
        <div className="flex min-w-0 flex-1 gap-4">
          {hasOverdue && (
            <TaskColumn
              className="min-w-0 flex-1"
              title="Просроченные задачи"
              count={overdueTasks.length}
              accent="red"
              tasks={overdueTasks}
              emptyText="Нет просроченных задач"
              onDealOpen={handleDealOpen}
            />
          )}
          <TaskColumn
            className="min-w-0 flex-1"
            title="Задачи на сегодня"
            count={todayTasks.length}
            accent="green"
            tasks={todayTasks}
            emptyText="Нет задач на сегодня"
            onDealOpen={handleDealOpen}
          />
        </div>

        <CalendarResizeHandle onResizeStart={handleResizeStart} />

        <div
          className={cn("flex min-h-0 shrink-0 flex-col", tasksPanelColumnClass)}
          style={{ width: calendarWidth, minWidth: MIN_CALENDAR_WIDTH_PX }}
        >
          <TasksCallCalendar className="h-full min-h-0" />
        </div>
      </div>
      </div>

      <DealDetailOverlay dealId={selectedDealId} onClose={handleDealClose} />
    </>
  );
}
