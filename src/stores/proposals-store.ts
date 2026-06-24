import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Proposal, ProposalBlock, ProposalStage } from "@/types";
import { seedProposals } from "@/data/seed";
import { STORAGE_KEYS, generateId } from "@/lib/store-utils";
import { sumStageDays } from "@/lib/proposals/stage-pricing";
import { generateUniqueDefaultSlug } from "@/lib/proposals/default-slug";

interface ProposalsState {
  proposals: Proposal[];
  lastSavedAt: string | null;
  getProposal: (id: string) => Proposal | undefined;
  getProposalBySlug: (slug: string) => Proposal | undefined;
  getProposalByDeal: (dealId: string) => Proposal | undefined;
  createProposal: (data: Partial<Proposal> & { title: string; clientName: string; defaultSlugPrefix?: string }) => string;
  updateProposal: (id: string, data: Partial<Proposal>) => void;
  updateBlocks: (id: string, blocks: ProposalBlock[]) => void;
  updateStages: (id: string, stages: ProposalStage[]) => void;
  duplicateProposal: (id: string) => string;
  deleteProposal: (id: string) => void;
  recordView: (slug: string, durationSeconds?: number) => void;
  recordPdfDownload: (slug: string) => void;
  reset: () => void;
}

export const useProposalsStore = create<ProposalsState>()(
  persist(
    (set, get) => ({
      proposals: seedProposals,
      lastSavedAt: null,
      getProposal: (id) => get().proposals.find((p) => p.id === id),
      getProposalBySlug: (slug) => get().proposals.find((p) => p.slug === slug),
      getProposalByDeal: (dealId) => get().proposals.find((p) => p.dealId === dealId),
      createProposal: (data) => {
        const id = generateId("prop");
        const existingSlugs = get().proposals.map((proposal) => proposal.slug);
        const proposal: Proposal = {
          id,
          dealId: data.dealId,
          title: data.title,
          clientName: data.clientName,
          type: data.type ?? "design_development",
          status: data.status ?? "draft",
          workFormat: data.workFormat ?? "exact_estimate",
          slug: data.slug?.trim() || generateUniqueDefaultSlug(existingSlugs, data.defaultSlugPrefix),
          totalCost: data.totalCost ?? 0,
          subtotalCost: data.subtotalCost,
          discount: data.discount ?? null,
          totalDurationDays: data.totalDurationDays,
          totalDurationWeeks: data.totalDurationWeeks ?? 0,
          stageCostPrecision: data.stageCostPrecision ?? "approximate",
          blocks: data.blocks ?? [],
          stages: data.stages ?? [],
          teamIds: data.teamIds ?? [],
          caseIds: data.caseIds ?? [],
          paymentScheduleId: data.paymentScheduleId,
          paymentScheduleFormat: data.paymentScheduleFormat,
          workStartDate: data.workStartDate,
          amoUrl: data.amoUrl,
          responsible: data.responsible ?? "Пётр Шпис",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          analytics: { views: 0, totalViewTimeSeconds: 0, pdfDownloaded: false, events: [] },
          wizardCompletedSteps: data.wizardCompletedSteps ?? [],
          analysisFacts: data.analysisFacts,
          publishedAt: data.publishedAt,
        };
        set((s) => ({ proposals: [proposal, ...s.proposals], lastSavedAt: new Date().toISOString() }));
        return id;
      },
      updateProposal: (id, data) =>
        set((s) => ({
          proposals: s.proposals.map((p) =>
            p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p
          ),
          lastSavedAt: new Date().toISOString(),
        })),
      updateBlocks: (id, blocks) =>
        set((s) => ({
          proposals: s.proposals.map((p) =>
            p.id === id ? { ...p, blocks, updatedAt: new Date().toISOString() } : p
          ),
          lastSavedAt: new Date().toISOString(),
        })),
      updateStages: (id, stages) => {
        const totalDurationDays = sumStageDays(stages);
        const totalDurationWeeks = Math.max(1, Math.round(totalDurationDays / 5));
        const totalCost = stages.reduce((sum, st) => sum + st.cost, 0);
        set((s) => ({
          proposals: s.proposals.map((p) =>
            p.id === id
              ? { ...p, stages, totalCost, totalDurationDays, totalDurationWeeks, updatedAt: new Date().toISOString() }
              : p
          ),
          lastSavedAt: new Date().toISOString(),
        }));
      },
      duplicateProposal: (id) => {
        const original = get().proposals.find((p) => p.id === id);
        if (!original) return "";
        const newId = generateId("prop");
        const duplicate: Proposal = {
          ...original,
          id: newId,
          title: `${original.title} (копия)`,
          slug: generateUniqueDefaultSlug(get().proposals.map((proposal) => proposal.slug)),
          status: "draft",
          publishedAt: undefined,
          analytics: { views: 0, totalViewTimeSeconds: 0, pdfDownloaded: false, events: [] },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({ proposals: [duplicate, ...s.proposals] }));
        return newId;
      },
      deleteProposal: (id) =>
        set((s) => ({ proposals: s.proposals.filter((p) => p.id !== id) })),
      recordView: (slug, durationSeconds) =>
        set((s) => ({
          proposals: s.proposals.map((p) => {
            if (p.slug !== slug) return p;
            const now = new Date().toISOString();
            return {
              ...p,
              analytics: {
                ...p.analytics,
                views: p.analytics.views + 1,
                firstOpenedAt: p.analytics.firstOpenedAt ?? now,
                lastOpenedAt: now,
                totalViewTimeSeconds: p.analytics.totalViewTimeSeconds + (durationSeconds ?? 0),
                events: [
                  ...p.analytics.events,
                  {
                    id: generateId("evt"),
                    type: p.analytics.views > 0 ? "reopened" : "opened",
                    createdAt: now,
                  },
                ],
              },
            };
          }),
        })),
      recordPdfDownload: (slug) =>
        set((s) => ({
          proposals: s.proposals.map((p) => {
            if (p.slug !== slug) return p;
            const now = new Date().toISOString();
            return {
              ...p,
              analytics: {
                ...p.analytics,
                pdfDownloaded: true,
                pdfDownloadedAt: now,
                events: [
                  ...p.analytics.events,
                  { id: generateId("evt"), type: "pdf", createdAt: now },
                ],
              },
            };
          }),
        })),
      reset: () => set({ proposals: seedProposals, lastSavedAt: null }),
    }),
    { name: STORAGE_KEYS.proposals, skipHydration: true }
  )
);
