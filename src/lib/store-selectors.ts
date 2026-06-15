import type { Call, Message, MissingInfoItem, Task } from "@/types";

/** Stable empty array for store getters — avoids new reference on each call */
export const EMPTY_ARRAY: never[] = [];

export function selectMessagesForDeal(messages: Message[], dealId: string): Message[] {
  return messages
    .filter((m) => m.dealId === dealId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function selectCallsForDeal(calls: Call[], dealId: string): Call[] {
  return calls
    .filter((c) => c.dealId === dealId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function selectTasksForDeal(tasks: Task[], dealId: string): Task[] {
  return tasks.filter((t) => t.dealId === dealId);
}

export function selectMissingInfoForDeal(items: MissingInfoItem[], dealId: string): MissingInfoItem[] {
  return items.filter((m) => m.dealId === dealId && !m.hidden);
}
