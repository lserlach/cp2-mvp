import { useShallow } from "zustand/react/shallow";
import { useCallsStore } from "@/stores/calls-store";
import { useDealsStore } from "@/stores/deals-store";

export function useDeal(dealId: string | null | undefined) {
  return useDealsStore((state) => (dealId ? state.getDeal(dealId) : undefined));
}

export function useDealCalls(dealId: string | null | undefined) {
  return useCallsStore(useShallow((state) => (dealId ? state.getCallsByDeal(dealId) : [])));
}

export function useDealMessages(dealId: string | null | undefined) {
  return useDealsStore(useShallow((state) => (dealId ? state.getDealMessages(dealId) : [])));
}
