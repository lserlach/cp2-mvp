import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Call, CallAnalysis } from "@/types";
import { seedCalls } from "@/data/seed";
import { STORAGE_KEYS, generateId } from "@/lib/store-utils";

interface CallsState {
  calls: Call[];
  getCall: (id: string) => Call | undefined;
  getCallsByDeal: (dealId: string) => Call[];
  addCall: (call: Omit<Call, "id" | "processingStatus" | "usedInProposal" | "agendaPosted">) => string;
  updateCall: (id: string, data: Partial<Call>) => void;
  setCallAnalysis: (id: string, analysis: CallAnalysis) => void;
  updateClientAgenda: (id: string, clientAgenda: string) => void;
  deleteCall: (id: string) => boolean;
  reset: () => void;
}

export const useCallsStore = create<CallsState>()(
  persist(
    (set, get) => ({
      calls: seedCalls,
      getCall: (id) => get().calls.find((c) => c.id === id),
      getCallsByDeal: (dealId) =>
        get().calls.filter((c) => c.dealId === dealId).sort((a, b) => b.date.localeCompare(a.date)),
      addCall: (call) => {
        const id = generateId("call");
        set((s) => ({
          calls: [
            {
              ...call,
              id,
              processingStatus: "pending" as const,
              usedInProposal: false,
              agendaPosted: false,
            },
            ...s.calls,
          ],
        }));
        return id;
      },
      updateCall: (id, data) =>
        set((s) => ({
          calls: s.calls.map((c) => (c.id === id ? { ...c, ...data } : c)),
        })),
      setCallAnalysis: (id, analysis) =>
        set((s) => ({
          calls: s.calls.map((c) =>
            c.id === id ? { ...c, analysis, processingStatus: "processed" as const } : c
          ),
        })),
      updateClientAgenda: (id, clientAgenda) =>
        set((s) => ({
          calls: s.calls.map((c) =>
            c.id === id && c.analysis
              ? { ...c, analysis: { ...c.analysis, clientAgenda } }
              : c
          ),
        })),
      deleteCall: (id) => {
        const exists = get().calls.some((c) => c.id === id);
        if (!exists) return false;
        set((s) => ({ calls: s.calls.filter((c) => c.id !== id) }));
        return true;
      },
      reset: () => set({ calls: seedCalls }),
    }),
    { name: STORAGE_KEYS.calls, skipHydration: true }
  )
);
