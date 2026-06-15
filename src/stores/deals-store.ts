import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Deal, DealSummary, MissingInfoItem, Message, ActivityEvent } from "@/types";
import { seedDeals, seedSummaries, seedMissingInfo, seedMessages, seedActivity } from "@/data/seed";
import { STORAGE_KEYS, generateId } from "@/lib/store-utils";

interface DealsState {
  deals: Deal[];
  summaries: DealSummary[];
  missingInfo: MissingInfoItem[];
  messages: Message[];
  activity: ActivityEvent[];
  getDeal: (id: string) => Deal | undefined;
  getDealMessages: (dealId: string) => Message[];
  getDealSummary: (dealId: string) => DealSummary | undefined;
  getDealMissingInfo: (dealId: string) => MissingInfoItem[];
  updateDeal: (id: string, data: Partial<Deal>) => void;
  updateSummary: (dealId: string, data: Partial<DealSummary>) => void;
  toggleMissingInfo: (id: string) => void;
  hideMissingInfo: (id: string) => void;
  markMessageRead: (id: string) => void;
  addMessage: (message: Omit<Message, "id">) => void;
  addActivity: (event: ActivityEvent) => void;
  markActivityRead: (id: string) => void;
  markAllActivityRead: () => void;
  reset: () => void;
}

export const useDealsStore = create<DealsState>()(
  persist(
    (set, get) => ({
      deals: seedDeals,
      summaries: seedSummaries,
      missingInfo: seedMissingInfo,
      messages: seedMessages,
      activity: seedActivity,
      getDeal: (id) => get().deals.find((d) => d.id === id),
      getDealMessages: (dealId) =>
        get().messages.filter((m) => m.dealId === dealId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
      getDealSummary: (dealId) => get().summaries.find((s) => s.dealId === dealId),
      getDealMissingInfo: (dealId) => get().missingInfo.filter((m) => m.dealId === dealId && !m.hidden),
      updateDeal: (id, data) =>
        set((s) => ({ deals: s.deals.map((d) => (d.id === id ? { ...d, ...data } : d)) })),
      updateSummary: (dealId, data) =>
        set((s) => ({
          summaries: s.summaries.some((sum) => sum.dealId === dealId)
            ? s.summaries.map((sum) => (sum.dealId === dealId ? { ...sum, ...data, updatedAt: new Date().toISOString() } : sum))
            : [...s.summaries, { dealId, clientWants: "", projectType: "", mainFunctionality: "", workFormat: "", budgetHint: "", timelineHint: "", objections: [], nextStep: "", updatedAt: new Date().toISOString(), ...data }],
        })),
      toggleMissingInfo: (id) =>
        set((s) => ({
          missingInfo: s.missingInfo.map((m) => (m.id === id ? { ...m, checked: !m.checked } : m)),
        })),
      hideMissingInfo: (id) =>
        set((s) => ({
          missingInfo: s.missingInfo.map((m) => (m.id === id ? { ...m, hidden: true } : m)),
        })),
      markMessageRead: (id) =>
        set((s) => ({
          messages: s.messages.map((m) => (m.id === id ? { ...m, read: true } : m)),
        })),
      addMessage: (message) =>
        set((s) => {
          const createdAt = message.createdAt;
          const newMessage: Message = { ...message, id: generateId("msg") };
          const isSystemEvent = message.kind === "task_completed";

          return {
            messages: [...s.messages, newMessage],
            deals: s.deals.map((d) =>
              d.id === message.dealId && !isSystemEvent
                ? {
                    ...d,
                    lastContactAt: createdAt,
                    lastMessagePreview: message.text.slice(0, 120),
                    hasUnreadMessage: false,
                  }
                : d
            ),
          };
        }),
      addActivity: (event) => set((s) => ({ activity: [event, ...s.activity] })),
      markActivityRead: (id) =>
        set((s) => ({
          activity: s.activity.map((a) => (a.id === id ? { ...a, read: true } : a)),
        })),
      markAllActivityRead: () =>
        set((s) => ({
          activity: s.activity.map((a) => ({ ...a, read: true })),
        })),
      reset: () =>
        set({
          deals: seedDeals,
          summaries: seedSummaries,
          missingInfo: seedMissingInfo,
          messages: seedMessages,
          activity: seedActivity,
        }),
    }),
    { name: STORAGE_KEYS.deals, skipHydration: true }
  )
);
