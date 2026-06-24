import { useAppStore } from "@/stores/app-store";
import { useProposalsStore } from "@/stores/proposals-store";
import { useLibraryStore } from "@/stores/library-store";
import { useSettingsStore } from "@/stores/settings-store";
import { useWizardStore } from "@/stores/proposal-wizard-store";
import {
  TEST_PUBLIC_PROPOSAL_ID,
  testPublicProposal,
} from "@/data/seed/test-public-proposal";
import { seedEmployees, seedCases, seedTemplates, seedStages, seedContentBlocks, seedContentCards, seedMediaAssets } from "@/data/seed";
import { defaultPaymentSchedules } from "@/lib/library/payment-schedules";
import { LIBRARY_SEED_VERSION } from "@/data/seed/library-version";
import { mergeEmployeesWithSeed } from "@/lib/library/merge-employees";
import { mergeTemplatesWithSeed } from "@/lib/library/merge-templates";
import { mergeMediaAssetsWithSeed } from "@/lib/library/media-assets";

const persistedStores = [
  useAppStore,
  useProposalsStore,
  useLibraryStore,
  useSettingsStore,
  useWizardStore,
];

/** Rehydrate all persisted Zustand stores on the client after SSR. */
export function rehydrateAllStores(): Promise<void> {
  return Promise.all(persistedStores.map((store) => store.persist.rehydrate())).then(() => {
    useProposalsStore.setState((state) => {
      if (state.proposals.some((p) => p.id === TEST_PUBLIC_PROPOSAL_ID)) {
        return {};
      }
      return { proposals: [testPublicProposal, ...state.proposals] };
    });

    useLibraryStore.setState((state) => {
      if (state.seedVersion === LIBRARY_SEED_VERSION) {
        return {};
      }

      useProposalsStore.setState((proposalState) => ({
        proposals: proposalState.proposals.some((p) => p.id === TEST_PUBLIC_PROPOSAL_ID)
          ? proposalState.proposals.map((p) =>
              p.id === TEST_PUBLIC_PROPOSAL_ID ? testPublicProposal : p
            )
          : [testPublicProposal, ...proposalState.proposals],
      }));

      return {
        seedVersion: LIBRARY_SEED_VERSION,
        employees: mergeEmployeesWithSeed(state.employees, seedEmployees),
        templates: mergeTemplatesWithSeed(state.templates, seedTemplates),
        cases: seedCases,
        stages: seedStages,
        paymentSchedules: defaultPaymentSchedules,
        contentBlocks: seedContentBlocks,
        contentCards: seedContentCards,
        mediaAssets: mergeMediaAssetsWithSeed(state.mediaAssets ?? [], seedMediaAssets),
      };
    });
  });
}
