import type { Task } from "@/types";
import { formatTaskCategoryLabel } from "@/types";
import { formatTaskDueLabel } from "@/lib/format";
import { TaskTypeIcon } from "@/components/dashboard/task-type-icon";

interface TaskCardProps {
  task: Task;
  onDealOpen?: (dealId: string) => void;
}

export function TaskCard({ task, onDealOpen }: TaskCardProps) {
  const { label: dueLabel, isOverdue: dueOverdue } = formatTaskDueLabel(task.dueDate);
  const contact = task.contactName ?? task.clientName;

  return (
    <article className="task-card w-full rounded-[var(--radius-control)] bg-white px-2.5 py-2">
      <p className="truncate text-xs text-[var(--text-secondary)]">{contact}</p>
      {onDealOpen ? (
        <button
          type="button"
          onClick={() => onDealOpen(task.dealId)}
          className="block w-full truncate text-left text-sm leading-snug text-[var(--accent-blue)] hover:underline"
        >
          {task.projectName}
        </button>
      ) : (
        <p className="truncate text-sm leading-snug text-[var(--accent-blue)]">{task.projectName}</p>
      )}
      <p className="mt-1 truncate text-xs">
        <span className={dueOverdue ? "text-[var(--error)]" : "text-[var(--text-secondary)]"}>
          {dueLabel}
        </span>
      </p>
      <p className="mt-1 flex items-center gap-1.5 truncate text-xs">
        <TaskTypeIcon
          type={task.type}
          size={13}
          isPreliminary={task.type === "call" ? task.isPreliminary : undefined}
        />
        <span className="text-[var(--text-primary)]">{formatTaskCategoryLabel(task.type)}</span>
      </p>
    </article>
  );
}
