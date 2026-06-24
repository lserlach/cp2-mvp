import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AnalysisFact, BlockType, PaymentScheduleFormat, ProposalBlock, ProposalStage, ProposalType, TextCpContentMode, TextCpStructureBlock, WorkFormat } from "@/types";
import type { CustomPaymentRow } from "@/lib/proposals/payment-schedule";
import { defaultWorkStartDate } from "@/lib/proposals/payment-schedule";
import { generateId } from "@/lib/store-utils";
import type { DesignFirstPackage } from "@/lib/proposals/design-first";
import { DEFAULT_SECTIONS, normalizeWizardSections } from "@/types";
import { getTeamIdsForProposalType } from "@/lib/proposals/team-templates";
import { DEFAULT_TEMPLATE_ICON } from "@/lib/proposals/template-icons";
import {
  DEFAULT_TEXT_CP_GENERATION_PROMPT,
  migrateLegacyTextCpBlocks,
  parseMarkdownToTextCpBlocks,
} from "@/lib/proposals/text-cp-structure";
import type { WizardStageBlock, WizardTemplateVariant } from "@/lib/proposals/stage-blocks";
import { STORAGE_KEYS } from "@/lib/store-utils";
import { useProposalsStore } from "@/stores/proposals-store";
import { useSettingsStore } from "@/stores/settings-store";
import { generateUniqueDefaultSlug } from "@/lib/proposals/default-slug";
import { proposalToWizardState } from "@/lib/proposals/proposal-to-wizard";

export type WizardMode = "auto" | "manual" | "template" | "edit";

export interface WizardState {
  proposalId: string | null;
  dealId: string | null;
  currentStep: number;
  mode: WizardMode;
  editingTemplateId: string | null;
  templateDescription: string;
  templateIcon: string;
  textCpContentMode: TextCpContentMode;
  textCpBlocks: TextCpStructureBlock[];
  textCpGenerationPrompt: string;
  sectionContentBlockIds: Partial<Record<BlockType, string>>;
  includedCalls: string[];
  includedMessages: boolean;
  analysisFacts: AnalysisFact[];
  proposalType: ProposalType;
  workFormat: WorkFormat;
  designFirstPackage: DesignFirstPackage;
  templateId: string;
  /** Mutually exclusive template packages (template editor + CP variant pick) */
  templateVariants: WizardTemplateVariant[];
  activeVariantId: string | null;
  /** Selected package when creating CP from a template with variants */
  selectedVariantId: string | null;
  /** Named blocks included together in CP (Design + Development, etc.) */
  stageBlocks: WizardStageBlock[];
  activeStageBlockId: string | null;
  sectionContentByType: Partial<Record<BlockType, Record<string, unknown>>>;
  sections: Array<{ id: string; type: string; title: string; enabled: boolean; order: number }>;
  stages: ProposalStage[];
  stageCostCalcMode: "hourly" | "custom";
  stageCostPrecision: "approximate" | "exact";
  hourlyRate: number;
  discountEnabled: boolean;
  discountType: "percent" | "fixed";
  discountValue: number;
  pricingMode: "ai" | "manual";
  manualTotalCost: number;
  manualTotalWeeks: number;
  teamIds: string[];
  caseIds: string[];
  paymentScheduleId: string;
  paymentScheduleFormat: PaymentScheduleFormat;
  workStartDate: string;
  customPaymentRows: CustomPaymentRow[];
  generatedBlocks: ProposalBlock[];
  checklist: Record<string, boolean>;
  slug: string;
  amoUrl: string;
  proposalTitle: string;
  setField: <K extends keyof WizardState>(key: K, value: WizardState[K]) => void;
  initWizard: (dealId: string | null, mode: "auto" | "manual", proposalId?: string) => void;
  initEditWizard: (proposalId: string) => void;
  initTemplateWizard: (patch?: TemplateWizardInit) => void;
  reset: () => void;
}

export type TemplateWizardInit = Partial<
  Omit<WizardState, "setField" | "initWizard" | "initTemplateWizard" | "reset">
>;

const initialState = {
  proposalId: null as string | null,
  dealId: null as string | null,
  currentStep: 9,
  mode: "manual" as WizardMode,
  editingTemplateId: null as string | null,
  templateDescription: "",
  templateIcon: DEFAULT_TEMPLATE_ICON,
  textCpContentMode: "template" as TextCpContentMode,
  textCpBlocks: [] as TextCpStructureBlock[],
  textCpGenerationPrompt: DEFAULT_TEXT_CP_GENERATION_PROMPT,
  sectionContentBlockIds: {} as Partial<Record<BlockType, string>>,
  includedCalls: [] as string[],
  includedMessages: true,
  analysisFacts: [] as AnalysisFact[],
  proposalType: "design_development" as ProposalType,
  workFormat: "exact_estimate" as WorkFormat,
  designFirstPackage: 320 as DesignFirstPackage,
  templateId: "",
  templateVariants: [] as WizardTemplateVariant[],
  activeVariantId: null as string | null,
  selectedVariantId: null as string | null,
  stageBlocks: [] as WizardStageBlock[],
  activeStageBlockId: null as string | null,
  sectionContentByType: {},
  sections: normalizeWizardSections(
    DEFAULT_SECTIONS.map((s, i) => ({
      id: `sec-${i}`,
      type: s.type,
      title: s.title,
      enabled: true,
      order: i,
    }))
  ),
  stages: [] as ProposalStage[],
  stageCostCalcMode: "hourly" as const,
  stageCostPrecision: "approximate" as const,
  hourlyRate: 2_000,
  discountEnabled: false,
  discountType: "percent" as const,
  discountValue: 0,
  pricingMode: "ai" as const,
  manualTotalCost: 0,
  manualTotalWeeks: 0,
  teamIds: getTeamIdsForProposalType("design_development"),
  caseIds: [] as string[],
  paymentScheduleId: "pay-1",
  paymentScheduleFormat: "fifty_fifty" as PaymentScheduleFormat,
  workStartDate: defaultWorkStartDate(),
  customPaymentRows: [] as CustomPaymentRow[],
  generatedBlocks: [] as ProposalBlock[],
  checklist: {
    text: false,
    timeline: false,
    cost: false,
    payment: false,
    team: false,
    cases: false,
    contacts: false,
    link: false,
  },
  slug: "",
  amoUrl: "",
  proposalTitle: "",
};

export const useWizardStore = create<WizardState>()(
  persist(
    (set) => ({
      ...initialState,
      setField: (key, value) => set({ [key]: value }),
      initWizard: (_dealId, mode, proposalId) => {
        const { proposals } = useProposalsStore.getState();
        const { defaultSlug } = useSettingsStore.getState().proposalSettings;
        const slug = generateUniqueDefaultSlug(
          proposals.map((proposal) => proposal.slug),
          defaultSlug
        );

        set({
          ...initialState,
          dealId: null,
          mode: mode === "auto" ? "manual" : mode,
          proposalId: proposalId ?? null,
          currentStep: 9,
          slug,
        });
      },
      initEditWizard: (proposalId) => {
        const proposal = useProposalsStore.getState().getProposal(proposalId);
        if (!proposal) return;

        set({
          ...initialState,
          ...proposalToWizardState(proposal),
          mode: "edit",
          proposalId,
          currentStep: 9,
        });
      },
      initTemplateWizard: (patch) => {
        set({
          ...initialState,
          mode: "template",
          editingTemplateId: null,
          templateDescription: "",
          templateIcon: DEFAULT_TEMPLATE_ICON,
          textCpContentMode: "template",
          textCpBlocks: [],
          textCpGenerationPrompt: DEFAULT_TEXT_CP_GENERATION_PROMPT,
          currentStep: 9,
          templateId: "",
          proposalType: "other",
          workFormat: "custom",
          teamIds: getTeamIdsForProposalType("other"),
          stages: [],
          templateVariants: [],
          activeVariantId: null,
          selectedVariantId: null,
          stageBlocks: [],
          activeStageBlockId: null,
          pricingMode: "manual",
          sectionContentBlockIds: {},
          ...patch,
        });
      },
      reset: () => set(initialState),
    }),
    { name: STORAGE_KEYS.wizard, skipHydration: true, version: 9,
      migrate: (persisted) => {
        const state = (persisted ?? {}) as Record<string, unknown>;
        const rawVariants = state.templateVariants as Array<Record<string, unknown>> | undefined;
        const legacyPaymentScheduleId = state.paymentScheduleId as string | undefined;
        const legacyBodyTemplate = state.textCpBodyTemplate as string | undefined;
        const legacyBlocks = state.textCpBlocks as unknown[] | undefined;

        const textCpBlocks =
          legacyBlocks && legacyBlocks.length > 0
            ? migrateLegacyTextCpBlocks(legacyBlocks)
            : legacyBodyTemplate?.trim()
              ? parseMarkdownToTextCpBlocks(legacyBodyTemplate)
              : [];

        const templateVariants: WizardTemplateVariant[] = (rawVariants ?? []).map((variant) => {
          const nestedBlocks = variant.stageBlocks as WizardStageBlock[] | undefined;
          if (nestedBlocks && nestedBlocks.length > 0) {
            return variant as unknown as WizardTemplateVariant;
          }

          const legacyStages = variant.stages as ProposalStage[] | undefined;
          return {
            id: String(variant.id ?? generateId("var")),
            name: String(variant.name ?? "Вариант"),
            description: String(variant.description ?? ""),
            stageBlocks: legacyStages?.length
              ? [
                  {
                    id: generateId("sb"),
                    name: "Блок 1",
                    description: "",
                    stages: legacyStages,
                  },
                ]
              : [],
          };
        });

        return {
          ...state,
          templateVariants,
          activeVariantId: (state.activeVariantId as string | null | undefined) ?? null,
          stageBlocks: (state.stageBlocks as WizardStageBlock[] | undefined) ?? [],
          activeStageBlockId: (state.activeStageBlockId as string | null | undefined) ?? null,
          textCpContentMode: (state.textCpContentMode as TextCpContentMode | undefined) ?? "template",
          textCpBlocks,
          textCpGenerationPrompt:
            (state.textCpGenerationPrompt as string | undefined) ?? DEFAULT_TEXT_CP_GENERATION_PROMPT,
          paymentScheduleFormat:
            (state.paymentScheduleFormat as PaymentScheduleFormat | undefined) ??
            (legacyPaymentScheduleId === "pay-4" ? "custom" : "fifty_fifty"),
          workStartDate: (state.workStartDate as string | undefined) ?? defaultWorkStartDate(),
          customPaymentRows: (state.customPaymentRows as CustomPaymentRow[] | undefined) ?? [],
        };
      },
    }
  )
);
