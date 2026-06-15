import { useMemo } from "react";
import type { Call, Deal, Message, MissingInfoItem, Task, DealSummary } from "@/types";
import { useDealsStore } from "@/stores/deals-store";
import { useCallsStore } from "@/stores/calls-store";
import { useTasksStore } from "@/stores/tasks-store";
import { EMPTY_ARRAY } from "@/lib/store-selectors";

export function useDeal(dealId: string | null | undefined): Deal | undefined {
  const deals = useDealsStore((s) => s.deals);
  return useMemo(() => (dealId ? deals.find((d) => d.id === dealId) : undefined), [deals, dealId]);
}

export function useDealCalls(dealId: string | null | undefined): Call[] {
  const allCalls = useCallsStore((s) => s.calls);
  return useMemo(() => {
    if (!dealId) return EMPTY_ARRAY as Call[];
    return allCalls
      .filter((c) => c.dealId === dealId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [allCalls, dealId]);
}

export function useDealMessages(dealId: string | null | undefined): Message[] {
  const allMessages = useDealsStore((s) => s.messages);
  return useMemo(() => {
    if (!dealId) return EMPTY_ARRAY as Message[];
    return allMessages
      .filter((m) => m.dealId === dealId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [allMessages, dealId]);
}

export function useDealTasks(dealId: string | null | undefined): Task[] {
  const allTasks = useTasksStore((s) => s.tasks);
  return useMemo(() => {
    if (!dealId) return EMPTY_ARRAY as Task[];
    return allTasks.filter((t) => t.dealId === dealId);
  }, [allTasks, dealId]);
}

export function useDealSummary(dealId: string | null | undefined): DealSummary | undefined {
  const summaries = useDealsStore((s) => s.summaries);
  return useMemo(
    () => (dealId ? summaries.find((s) => s.dealId === dealId) : undefined),
    [summaries, dealId]
  );
}

export function useDealMissingInfo(dealId: string | null | undefined): MissingInfoItem[] {
  const items = useDealsStore((s) => s.missingInfo);
  return useMemo(() => {
    if (!dealId) return EMPTY_ARRAY as MissingInfoItem[];
    return items.filter((m) => m.dealId === dealId && !m.hidden);
  }, [items, dealId]);
}
