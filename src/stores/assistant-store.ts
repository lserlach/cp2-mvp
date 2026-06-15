import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AIChatMessage, AssistantChat } from "@/types";
import { STORAGE_KEYS, generateId } from "@/lib/store-utils";
import { EMPTY_ARRAY } from "@/lib/store-selectors";

interface AssistantState {
  chats: AssistantChat[];
  activeChatId: string | null;
  dealChats: Record<string, AIChatMessage[]>;
  createChat: () => string;
  setActiveChat: (id: string) => void;
  addChatMessage: (chatId: string, msg: Omit<AIChatMessage, "id" | "createdAt">) => void;
  getActiveChat: () => AssistantChat | undefined;
  addDealMessage: (dealId: string, msg: Omit<AIChatMessage, "id" | "createdAt">) => void;
  getDealChat: (dealId: string) => AIChatMessage[];
  dealDraftInputs: Record<string, string>;
  setDealDraftInput: (dealId: string, text: string) => void;
  consumeDealDraftInput: (dealId: string) => string | undefined;
  widgetOpen: boolean;
  widgetDraftInput: string | null;
  openWidget: (draft?: string) => void;
  setWidgetOpen: (open: boolean) => void;
  consumeWidgetDraftInput: () => string | undefined;
  clearAllChats: () => void;
}

function buildChat(title = "Новый чат"): AssistantChat {
  const now = new Date().toISOString();
  return {
    id: generateId("chat"),
    title,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

function truncateTitle(text: string, max = 42): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1)}…`;
}

function createInitialAssistantState() {
  const chat = buildChat();
  return {
    chats: [chat],
    activeChatId: chat.id,
    dealChats: {},
    dealDraftInputs: {},
    widgetOpen: false,
    widgetDraftInput: null,
  };
}

interface PersistedAssistantState {
  chats?: AssistantChat[];
  activeChatId?: string | null;
  dealChats?: Record<string, AIChatMessage[]>;
  globalMessages?: AIChatMessage[];
}

export const useAssistantStore = create<AssistantState>()(
  persist(
    (set, get) => ({
      ...createInitialAssistantState(),
      createChat: () => {
        const chat = buildChat();
        set((s) => ({
          chats: [chat, ...s.chats],
          activeChatId: chat.id,
        }));
        return chat.id;
      },
      setActiveChat: (id) => set({ activeChatId: id }),
      addChatMessage: (chatId, msg) =>
        set((s) => {
          const now = new Date().toISOString();
          const message: AIChatMessage = {
            ...msg,
            id: generateId("ai"),
            createdAt: now,
          };

          return {
            chats: s.chats.map((chat) => {
              if (chat.id !== chatId) return chat;
              const isFirstUserMessage =
                msg.role === "user" && chat.messages.every((m) => m.role !== "user");
              return {
                ...chat,
                title: isFirstUserMessage ? truncateTitle(msg.content) : chat.title,
                messages: [...chat.messages, message],
                updatedAt: now,
              };
            }),
          };
        }),
      getActiveChat: () => {
        const { chats, activeChatId } = get();
        const activeId = activeChatId ?? chats[0]?.id ?? null;
        return chats.find((chat) => chat.id === activeId);
      },
      addDealMessage: (dealId, msg) =>
        set((s) => ({
          dealChats: {
            ...s.dealChats,
            [dealId]: [
              ...(s.dealChats[dealId] ?? []),
              { ...msg, id: generateId("ai"), createdAt: new Date().toISOString() },
            ],
          },
        })),
      getDealChat: (dealId) => get().dealChats[dealId] ?? (EMPTY_ARRAY as AIChatMessage[]),
      dealDraftInputs: {},
      setDealDraftInput: (dealId, text) =>
        set((s) => ({
          dealDraftInputs: { ...s.dealDraftInputs, [dealId]: text },
        })),
      consumeDealDraftInput: (dealId) => {
        const draft = get().dealDraftInputs[dealId];
        if (!draft) return undefined;
        set((s) => {
          const next = { ...s.dealDraftInputs };
          delete next[dealId];
          return { dealDraftInputs: next };
        });
        return draft;
      },
      widgetOpen: false,
      widgetDraftInput: null,
      openWidget: (draft) =>
        set({
          widgetOpen: true,
          widgetDraftInput: draft?.trim() ? draft.trim() : null,
        }),
      setWidgetOpen: (open) =>
        set((s) => ({
          widgetOpen: open,
          widgetDraftInput: open ? s.widgetDraftInput : null,
        })),
      consumeWidgetDraftInput: () => {
        const draft = get().widgetDraftInput;
        if (!draft) return undefined;
        set({ widgetDraftInput: null });
        return draft;
      },
      clearAllChats: () => {
        const initial = createInitialAssistantState();
        set({ ...initial, widgetOpen: false, widgetDraftInput: null });
      },
    }),
    {
      name: STORAGE_KEYS.assistant,
      skipHydration: true,
      version: 1,
      migrate: (persisted: unknown) => {
        const state = persisted as PersistedAssistantState;
        if (state.chats?.length) {
          return {
            chats: state.chats,
            activeChatId: state.activeChatId ?? state.chats[0]?.id ?? null,
            dealChats: state.dealChats ?? {},
          };
        }

        const legacyMessages = state.globalMessages ?? [];
        const chat = buildChat(legacyMessages.length ? "Импортированный чат" : "Новый чат");
        if (legacyMessages.length) {
          chat.messages = legacyMessages;
          chat.updatedAt = legacyMessages[legacyMessages.length - 1]?.createdAt ?? chat.updatedAt;
        }

        return {
          chats: [chat],
          activeChatId: chat.id,
          dealChats: state.dealChats ?? {},
        };
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        if (!state.activeChatId && state.chats[0]) {
          state.setActiveChat(state.chats[0].id);
        }
      },
    }
  )
);
