import type { Call, Task } from "@/types";

function formatCallTaskTitle(title: string): string {
  const trimmed = title.trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function toMinuteKey(iso: string): string {
  return new Date(iso).toISOString().slice(0, 16);
}

function findLinkedCallTask(call: Call, tasks: Task[]): Task | undefined {
  if (call.taskId) {
    const linked = tasks.find((task) => task.id === call.taskId);
    if (linked?.type === "call") return linked;
  }

  const callMinute = toMinuteKey(call.date);
  const exact = tasks.find(
    (task) =>
      task.dealId === call.dealId &&
      task.type === "call" &&
      toMinuteKey(task.dueDate) === callMinute
  );
  if (exact) return exact;

  const callDay = call.date.slice(0, 10);
  const dayTasks = tasks.filter(
    (task) =>
      task.dealId === call.dealId &&
      task.type === "call" &&
      task.dueDate.startsWith(callDay)
  );
  if (dayTasks.length === 1) return dayTasks[0];

  return undefined;
}

export function getCallDisplayTitle(call: Call, tasks: Task[]): string {
  const task = findLinkedCallTask(call, tasks);
  if (task) return formatCallTaskTitle(task.title);
  return call.title;
}
