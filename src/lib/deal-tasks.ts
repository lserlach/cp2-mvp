import type { Message, MessageChannel, Task, TaskType } from "@/types";
import { TASK_AMO_CATEGORY, TASK_CATEGORY_LABELS, formatTaskLabel } from "@/types";
import { useDealsStore } from "@/stores/deals-store";
import { useTasksStore } from "@/stores/tasks-store";
import { isOverdue } from "@/lib/format";

const ACTIVE_STATUSES = new Set<Task["status"]>(["pending", "in_progress"]);

export function formatTaskCompletedMessage(task: Task): string {
  if (task.type === "call" && task.isPreliminary) {
    return `Задача выполнена: ${TASK_CATEGORY_LABELS.call} (предварительно): ${task.title}`;
  }
  return `Задача выполнена: ${formatTaskLabel(task.type, task.title)}`;
}

function inferTaskTypeFromCompletedText(text: string): TaskType | undefined {
  const payload = text.replace(/^Задача выполнена:\s*/, "");
  const lowerPayload = payload.toLowerCase();

  if (payload.startsWith("Звонок")) {
    if (lowerPayload.includes("транскript") || lowerPayload.includes("транскрипт")) {
      return "process_transcript";
    }
    return "call";
  }

  if (payload.startsWith("Связаться:")) {
    if (lowerPayload.includes("ответ")) return "reply_message";
    return "ping_client";
  }

  if (payload.startsWith("КП:")) {
    if (lowerPayload.includes("seo")) return "seo_check";
    if (lowerPayload.includes("провер")) return "review_proposal";
    return "prepare_proposal";
  }

  if (payload.startsWith("Закрытие:")) return "close_deal";

  const matchedTypes = (Object.entries(TASK_AMO_CATEGORY) as [TaskType, { prefix: string }][])
    .filter(([, meta]) => payload.startsWith(`${meta.prefix}:`))
    .map(([type]) => type);

  return matchedTypes[0];
}

export function resolveCompletedMessageTaskType(
  dealId: string,
  message: Pick<Message, "text" | "taskType">
): TaskType | undefined {
  if (message.taskType) return message.taskType;

  const matchedTask = useTasksStore
    .getState()
    .getTasksByDeal(dealId)
    .find((task) => formatTaskCompletedMessage(task) === message.text);
  if (matchedTask) return matchedTask.type;

  return inferTaskTypeFromCompletedText(message.text);
}

export function resolveCompletedMessageTaskPreliminary(
  dealId: string,
  message: Pick<Message, "text" | "taskType" | "taskIsPreliminary">
): boolean | undefined {
  if (message.taskIsPreliminary !== undefined) return message.taskIsPreliminary;

  const matchedTask = useTasksStore
    .getState()
    .getTasksByDeal(dealId)
    .find((task) => formatTaskCompletedMessage(task) === message.text);
  if (matchedTask?.type === "call") return matchedTask.isPreliminary;

  const lowerText = message.text.toLowerCase();
  if (message.taskType === "call" || lowerText.includes("звонок")) {
    return lowerText.includes("предварительно");
  }

  return undefined;
}

export function getDealReplyChannel(dealId: string): MessageChannel {
  const messages = useDealsStore.getState().getDealMessages(dealId);
  const lastChatMessage = [...messages].reverse().find((message) => message.kind !== "task_completed");
  return lastChatMessage?.channel ?? "telegram";
}

export function getActiveDealTasks(dealId: string): Task[] {
  return useTasksStore
    .getState()
    .getTasksByDeal(dealId)
    .filter((task) => ACTIVE_STATUSES.has(task.status))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function syncDealTaskSummary(dealId: string): void {
  const nextTask = getActiveDealTasks(dealId)[0];

  useDealsStore.getState().updateDeal(dealId, {
    nextStep: nextTask
      ? formatTaskLabel(nextTask.type, nextTask.title, { isPreliminary: nextTask.isPreliminary })
      : undefined,
    nextTaskDue: nextTask?.dueDate,
    hasOverdueTask: nextTask ? isOverdue(nextTask.dueDate) : false,
  });
}
