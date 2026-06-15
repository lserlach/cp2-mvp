"use client";

import { useMemo } from "react";
import { CheckCircle } from "@phosphor-icons/react";
import type { Task } from "@/types";
import { formatTaskLabel, isScheduledCallTask } from "@/types";
import { useTasksStore } from "@/stores/tasks-store";
import { TaskTypeIcon } from "@/components/dashboard/task-type-icon";
import { TaskDateTimePicker } from "@/components/deals/task-datetime-picker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { formatTaskDueLabel } from "@/lib/format";
import {
  formatTaskScheduleLabel,
  getTaskDurationMinutes,
  parseScheduleFromIso,
} from "@/lib/task-schedule";
import { cn } from "@/lib/utils";

interface DealTaskItemProps {
  task: Task;
  compact?: boolean;
}

export function DealTaskItem({ task, compact = false }: DealTaskItemProps) {
  const completeTask = useTasksStore((s) => s.completeTask);
  const updateTaskSchedule = useTasksStore((s) => s.updateTaskSchedule);
  const updateTaskPreliminary = useTasksStore((s) => s.updateTaskPreliminary);

  const schedule = useMemo(
    () => parseScheduleFromIso(task.dueDate, getTaskDurationMinutes(task)),
    [task.dueDate, task.durationMinutes, task.type]
  );

  const scheduleLabel = formatTaskScheduleLabel(task);
  const { isOverdue } = formatTaskDueLabel(task.dueDate);
  const isCallTask = isScheduledCallTask(task.type);

  return (
    <article
      className={cn(
        "rounded-[var(--radius-control)] border border-[var(--border-custom)]/60 bg-[var(--base-blue)]/35",
        compact ? "px-2.5 py-2" : "px-3 py-2.5"
      )}
    >
      <div className="flex items-start gap-2">
        <TaskTypeIcon
          type={task.type}
          size={compact ? 14 : 16}
          isPreliminary={isCallTask ? task.isPreliminary : undefined}
        />
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "truncate font-medium leading-snug text-[var(--text-primary)]",
              compact ? "text-xs" : "text-sm"
            )}
          >
            {formatTaskLabel(task.type, task.title, { isPreliminary: task.isPreliminary })}
          </p>
          {isCallTask ? (
            <label className="mt-1.5 flex cursor-pointer items-center gap-2">
              <Checkbox
                checked={Boolean(task.isPreliminary)}
                onCheckedChange={(checked) => updateTaskPreliminary(task.id, checked === true)}
              />
              <span className="text-xs text-[var(--text-secondary)]">Предварительно</span>
            </label>
          ) : null}
          <TaskDateTimePicker
            value={schedule}
            onChange={(next) => updateTaskSchedule(task.id, next)}
            editingTaskId={task.id}
            popoverSide="left"
            popoverAlign="start"
            trigger={
              <button
                type="button"
                className={cn(
                  "mt-1 block max-w-full truncate text-left text-xs underline-offset-2 transition-colors hover:text-[var(--accent-blue)] hover:underline",
                  isOverdue ? "text-[var(--error)]" : "text-[var(--text-secondary)]"
                )}
              >
                {scheduleLabel}
              </button>
            }
          />
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 shrink-0 text-[var(--accent-blue)]"
          aria-label="Отметить выполненной"
          onClick={() => completeTask(task.id)}
        >
          <CheckCircle size={18} />
        </Button>
      </div>
    </article>
  );
}
