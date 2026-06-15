import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Employee,
  LibraryStage,
  ServiceTemplate,
  PaymentSchedule,
  CaseStudy,
  ContentBlock,
} from "@/types";
import {
  seedEmployees,
  seedStages,
  seedTemplates,
  seedPaymentSchedules,
  seedCases,
  seedContentBlocks,
} from "@/data/seed";
import { LIBRARY_SEED_VERSION } from "@/data/seed/library-version";
import { mergeEmployeesWithSeed } from "@/lib/library/merge-employees";
import { mergeTemplatesWithSeed } from "@/lib/library/merge-templates";
import { normalizeServiceTemplate } from "@/lib/proposals/service-template";
import { STORAGE_KEYS, generateId } from "@/lib/store-utils";

interface LibraryState {
  seedVersion: number;
  employees: Employee[];
  stages: LibraryStage[];
  templates: ServiceTemplate[];
  paymentSchedules: PaymentSchedule[];
  cases: CaseStudy[];
  contentBlocks: ContentBlock[];
  addEmployee: (e: Omit<Employee, "id">) => void;
  updateEmployee: (id: string, data: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  addStage: (s: Omit<LibraryStage, "id">) => void;
  updateStage: (id: string, data: Partial<LibraryStage>) => void;
  deleteStage: (id: string) => void;
  addCase: (c: Omit<CaseStudy, "id">) => void;
  updateCase: (id: string, data: Partial<CaseStudy>) => void;
  deleteCase: (id: string) => void;
  addPaymentSchedule: (p: Omit<PaymentSchedule, "id">) => void;
  updatePaymentSchedule: (id: string, data: Partial<PaymentSchedule>) => void;
  deletePaymentSchedule: (id: string) => void;
  addContentBlock: (b: Omit<ContentBlock, "id">) => void;
  updateContentBlock: (id: string, data: Partial<ContentBlock>) => void;
  deleteContentBlock: (id: string) => void;
  addTemplate: (t: Omit<ServiceTemplate, "id">) => void;
  updateTemplate: (id: string, data: Partial<ServiceTemplate>) => void;
  deleteTemplate: (id: string) => void;
  reset: () => void;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      seedVersion: LIBRARY_SEED_VERSION,
      employees: seedEmployees,
      stages: seedStages,
      templates: seedTemplates,
      paymentSchedules: seedPaymentSchedules,
      cases: seedCases,
      contentBlocks: seedContentBlocks,
      addEmployee: (e) =>
        set((s) => ({ employees: [...s.employees, { ...e, id: generateId("emp"), active: true }] })),
      updateEmployee: (id, data) =>
        set((s) => ({ employees: s.employees.map((e) => (e.id === id ? { ...e, ...data } : e)) })),
      deleteEmployee: (id) =>
        set((s) => ({ employees: s.employees.filter((e) => e.id !== id) })),
      addStage: (st) =>
        set((s) => ({ stages: [...s.stages, { ...st, id: generateId("stage") }] })),
      updateStage: (id, data) =>
        set((s) => ({ stages: s.stages.map((st) => (st.id === id ? { ...st, ...data } : st)) })),
      deleteStage: (id) =>
        set((s) => ({ stages: s.stages.filter((st) => st.id !== id) })),
      addCase: (c) =>
        set((s) => ({ cases: [...s.cases, { ...c, id: generateId("case") }] })),
      updateCase: (id, data) =>
        set((s) => ({ cases: s.cases.map((c) => (c.id === id ? { ...c, ...data } : c)) })),
      deleteCase: (id) =>
        set((s) => ({ cases: s.cases.filter((c) => c.id !== id) })),
      addPaymentSchedule: (p) =>
        set((s) => ({ paymentSchedules: [...s.paymentSchedules, { ...p, id: generateId("pay") }] })),
      updatePaymentSchedule: (id, data) =>
        set((s) => ({
          paymentSchedules: s.paymentSchedules.map((p) => (p.id === id ? { ...p, ...data } : p)),
        })),
      deletePaymentSchedule: (id) =>
        set((s) => ({ paymentSchedules: s.paymentSchedules.filter((p) => p.id !== id) })),
      addContentBlock: (b) =>
        set((s) => ({ contentBlocks: [...s.contentBlocks, { ...b, id: generateId("block") }] })),
      updateContentBlock: (id, data) =>
        set((s) => ({
          contentBlocks: s.contentBlocks.map((b) => (b.id === id ? { ...b, ...data } : b)),
        })),
      deleteContentBlock: (id) =>
        set((s) => ({ contentBlocks: s.contentBlocks.filter((b) => b.id !== id) })),
      addTemplate: (t) =>
        set((s) => ({
          templates: [
            ...s.templates,
            normalizeServiceTemplate({ ...t, id: generateId("tpl"), name: t.name, type: t.type }),
          ],
        })),
      updateTemplate: (id, data) =>
        set((s) => ({
          templates: s.templates.map((t) =>
            t.id === id
              ? normalizeServiceTemplate({ ...t, ...data, id: t.id, name: data.name ?? t.name, type: data.type ?? t.type })
              : t
          ),
        })),
      deleteTemplate: (id) =>
        set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),
      reset: () =>
        set({
          seedVersion: LIBRARY_SEED_VERSION,
          employees: seedEmployees,
          stages: seedStages,
          templates: seedTemplates,
          paymentSchedules: seedPaymentSchedules,
          cases: seedCases,
          contentBlocks: seedContentBlocks,
        }),
    }),
    {
      name: STORAGE_KEYS.library,
      skipHydration: true,
      version: 4,
      migrate: (persisted) => {
        const state = (persisted ?? {}) as Partial<LibraryState>;

        return {
          ...state,
          seedVersion: LIBRARY_SEED_VERSION,
          employees: mergeEmployeesWithSeed(state.employees ?? [], seedEmployees),
          templates: mergeTemplatesWithSeed(state.templates ?? [], seedTemplates),
          stages: seedStages,
          cases: seedCases,
        };
      },
    }
  )
);
