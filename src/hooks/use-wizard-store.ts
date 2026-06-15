import { useShallow } from "zustand/react/shallow";
import { useWizardStore, type WizardState } from "@/stores/proposal-wizard-store";

/** Stable multi-field selector for wizard store (avoids getSnapshot infinite loops) */
export function useWizardFields<T>(selector: (state: WizardState) => T): T {
  return useWizardStore(useShallow(selector));
}
