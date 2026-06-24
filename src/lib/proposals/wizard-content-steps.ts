import type { Icon } from "@phosphor-icons/react";
import {
  Article,
  Briefcase,
  CreditCard,
  Gift,
  ListBullets,
  Medal,
  Phone,
  Star,
  Tag,
  UsersThree,
} from "@phosphor-icons/react";
import type { BlockType, WizardSection } from "@/types";
import { LIBRARY_CONTENT_BLOCK_SECTION_TYPES } from "@/lib/library/content-block-section-types";
import type { WizardStepDef } from "@/components/proposals/wizard/wizard-constants";

/** Fixed step ids for per-section content editing (after pricing, before review). */
export const WIZARD_CONTENT_STEP_ID_BY_TYPE: Partial<Record<BlockType, number>> = {
  team: 61,
  payment: 62,
  "why-us": 63,
  included: 64,
  awards: 65,
  cases: 66,
  articles: 67,
  contacts: 68,
  "special-offer": 69,
};

export const WIZARD_CONTENT_TYPE_BY_STEP_ID = Object.fromEntries(
  Object.entries(WIZARD_CONTENT_STEP_ID_BY_TYPE).map(([type, id]) => [id, type])
) as Partial<Record<number, BlockType>>;

const CONTENT_STEP_TYPES: BlockType[] = [
  "team",
  "payment",
  ...LIBRARY_CONTENT_BLOCK_SECTION_TYPES.filter((type) => type !== "text"),
  "cases",
];

const CONTENT_STEP_ICONS: Partial<Record<BlockType, Icon>> = {
  team: UsersThree,
  cases: Briefcase,
  payment: CreditCard,
  "why-us": Star,
  included: Gift,
  "special-offer": Tag,
  awards: Medal,
  articles: Article,
  contacts: Phone,
};

const CONTENT_STEP_DESCRIPTIONS: Partial<Record<BlockType, string>> = {
  team: "Выберите комбо команды и настройте состав",
  cases: "Выберите комбо кейсов и настройте подборку",
  payment: "Настройте формат и дату начала работ",
  "why-us": "Выберите карточку из библиотеки и отметьте нужный контент",
  included: "Выберите карточку из библиотеки и отметьте нужный контент",
  "special-offer": "Настройте условия и выберите один подарок для этого КП",
  awards: "Выберите вариант наград и нужные карточки",
  articles: "Выберите вариант блока статей",
  contacts: "Выберите вариант контактов",
};

export function isLibraryDrivenContentStep(type: BlockType): boolean {
  return LIBRARY_CONTENT_BLOCK_SECTION_TYPES.includes(type) && type !== "text";
}

export function isWizardContentStepId(stepId: number): boolean {
  return stepId in WIZARD_CONTENT_TYPE_BY_STEP_ID;
}

export function getBlockTypeForWizardContentStep(stepId: number): BlockType | null {
  return WIZARD_CONTENT_TYPE_BY_STEP_ID[stepId] ?? null;
}

export function buildContentWizardSteps(sections: WizardSection[]): WizardStepDef[] {
  const steps: WizardStepDef[] = [];

  for (const section of [...sections].sort((a, b) => a.order - b.order)) {
    if (!section.enabled) continue;

    const type = section.type as BlockType;
    if (!CONTENT_STEP_TYPES.includes(type)) continue;

    const stepId = WIZARD_CONTENT_STEP_ID_BY_TYPE[type];
    if (!stepId) continue;

    steps.push({
      id: stepId,
      title: section.title,
      description: CONTENT_STEP_DESCRIPTIONS[type] ?? "Настройте содержимое раздела",
      icon: CONTENT_STEP_ICONS[type] ?? ListBullets,
      contentBlockType: type,
    });
  }

  return steps;
}

export function buildWizardStepSequence(
  baseSteps: WizardStepDef[],
  sections: WizardSection[],
  options?: { omitStepIds?: number[] }
): WizardStepDef[] {
  const omit = new Set(options?.omitStepIds ?? [6]);
  const filtered = baseSteps.filter((step) => !omit.has(step.id));
  const contentSteps = buildContentWizardSteps(sections);
  const pricingIndex = filtered.findIndex((step) => step.id === 5);

  if (pricingIndex === -1 || contentSteps.length === 0) {
    return filtered;
  }

  return [...filtered.slice(0, pricingIndex + 1), ...contentSteps, ...filtered.slice(pricingIndex + 1)];
}
