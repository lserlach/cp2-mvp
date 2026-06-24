import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CompanySettings, NotionIntegrationSettings, ProposalSettings } from "@/types";
import { STORAGE_KEYS, resetStorageKeys } from "@/lib/store-utils";
import { useDealsStore } from "./deals-store";
import { useTasksStore } from "./tasks-store";
import { useCallsStore } from "./calls-store";
import { useProposalsStore } from "./proposals-store";
import { useLibraryStore } from "./library-store";
import { useAssistantStore } from "./assistant-store";

const defaultCompany: CompanySettings = {
  name: "MakeDifference",
  email: "hello@makedifference.ru",
  telegram: "@makediff",
  max: "@makediff",
  website: "https://makedifference.ru",
  warrantyPeriod: "3 месяца",
  defaultSignature: "С уважением,\nКоманда MakeDifference",
  proposalContacts: "hello@makedifference.ru | Telegram: @makediff",
};

const defaultProposalSettings: ProposalSettings = {
  domain: "localhost:3000",
  defaultSlug: "project",
  defaultTemplateId: "tpl-full",
  defaultPaymentScheduleId: "pay-1",
  defaultContacts: "hello@makedifference.ru",
  autoCreatePdf: true,
  createSeoTask: false,
};

const defaultNotionIntegration: NotionIntegrationSettings = {
  enabled: false,
  workspaceUrl: "",
};

interface SettingsState {
  company: CompanySettings;
  proposalSettings: ProposalSettings;
  notionIntegration: NotionIntegrationSettings;
  updateCompany: (data: Partial<CompanySettings>) => void;
  updateProposalSettings: (data: Partial<ProposalSettings>) => void;
  updateNotionIntegration: (data: Partial<NotionIntegrationSettings>) => void;
  resetAllData: () => void;
  reloadSeedData: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      company: defaultCompany,
      proposalSettings: defaultProposalSettings,
      notionIntegration: defaultNotionIntegration,
      updateCompany: (data) => set((s) => ({ company: { ...s.company, ...data } })),
      updateProposalSettings: (data) =>
        set((s) => ({ proposalSettings: { ...s.proposalSettings, ...data } })),
      updateNotionIntegration: (data) =>
        set((s) => ({ notionIntegration: { ...s.notionIntegration, ...data } })),
      resetAllData: () => {
        resetStorageKeys([
          STORAGE_KEYS.deals,
          STORAGE_KEYS.tasks,
          STORAGE_KEYS.calls,
          STORAGE_KEYS.proposals,
          STORAGE_KEYS.library,
          STORAGE_KEYS.assistant,
          STORAGE_KEYS.wizard,
        ]);
        useDealsStore.getState().reset();
        useTasksStore.getState().reset();
        useCallsStore.getState().reset();
        useProposalsStore.getState().reset();
        useLibraryStore.getState().reset();
        useAssistantStore.getState().clearAllChats();
      },
      reloadSeedData: () => {
        useDealsStore.getState().reset();
        useTasksStore.getState().reset();
        useCallsStore.getState().reset();
        useProposalsStore.getState().reset();
        useLibraryStore.getState().reset();
      },
    }),
    { name: STORAGE_KEYS.settings, skipHydration: true }
  )
);
