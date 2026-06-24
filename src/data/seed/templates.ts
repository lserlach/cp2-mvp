import type { DesignFirstPackage } from "@/lib/proposals/design-first";
import type { ServiceTemplate, TemplateVariant } from "@/types";
import { getTeamIdsForProposalType } from "@/lib/proposals/team-templates";
import { createDefaultTemplateSections, normalizeServiceTemplate } from "@/lib/proposals/service-template";
import {
  buildDesignFirstStages,
  DESIGN_FIRST_PACKAGES,
  getDesignFirstTotalDays,
} from "@/lib/proposals/design-first";
import { computeBlockMetrics } from "@/lib/proposals/stage-blocks";

function buildDesignTemplateVariants(): TemplateVariant[] {
  const packages: DesignFirstPackage[] = [240, 320, 400];

  return packages.map((pkg) => {
    const config = DESIGN_FIRST_PACKAGES[pkg];
    const stages = buildDesignFirstStages(pkg).map(({ id: _id, ...stage }) => stage);
    const metrics = computeBlockMetrics(stages);

    return {
      id: `var-design-${pkg}`,
      name: config.label,
      description: `${getDesignFirstTotalDays(pkg)} раб. дней`,
      stageBlocks: [
        {
          id: `block-design-${pkg}`,
          name: "Дизайн",
          description: "UX/UI и прототипирование",
          stages,
        },
      ],
      minCost: metrics.minCost,
      estimatedWeeks: metrics.estimatedWeeks,
    };
  });
}

function buildFullCycleVariant(): TemplateVariant {
  const designStages = buildDesignFirstStages(320).map(({ id: _id, ...stage }) => stage);
  const launchStage = {
    order: 0,
    name: "Тестирование и запуск",
    description: "QA, исправление багов и публикация",
    result: "Рабочий продукт в production",
    durationWeeks: 1,
    durationDays: 5,
    cost: 80_000,
    team: ["Михаил Орлов"],
    dependsOnPrevious: true,
  };

  const stageBlocks = [
    {
      id: "block-design-full",
      name: "Дизайн",
      description: "UX/UI и прототипирование",
      stages: designStages,
    },
    {
      id: "block-dev-full",
      name: "Разработка",
      description: "Реализация и запуск",
      stages: [launchStage],
    },
  ];

  const allStages = stageBlocks.flatMap((block) => block.stages);
  const metrics = computeBlockMetrics(allStages);

  return {
    id: "var-full-standard",
    name: "Стандарт",
    description: "Дизайн + разработка",
    stageBlocks,
    minCost: metrics.minCost,
    estimatedWeeks: metrics.estimatedWeeks,
  };
}

function withContentBlocks(
  template: Omit<ServiceTemplate, "id" | "sections"> & {
    id: string;
    contentBlocks: Partial<Record<string, string>>;
    variants?: TemplateVariant[];
  }
): ServiceTemplate {
  const sections = createDefaultTemplateSections().map((section) => ({
    ...section,
    contentBlockId: template.contentBlocks[section.type],
  }));

  return normalizeServiceTemplate({
    id: template.id,
    name: template.name,
    type: template.type,
    workFormat: template.workFormat,
    description: template.description,
    sections,
    stageIds: template.stageIds,
    variants: template.variants,
    icon: template.icon,
    defaultVariantId: template.variants?.[1]?.id ?? template.variants?.[0]?.id,
    teamIds: template.teamIds,
    caseIds: template.caseIds,
    paymentScheduleId: template.paymentScheduleId,
    minCost: template.minCost,
    estimatedWeeks: template.estimatedWeeks,
  });
}

export const seedTemplates: ServiceTemplate[] = [
  withContentBlocks({
    id: "tpl-design",
    name: "Дизайн",
    type: "design",
    workFormat: "design_first",
    description: "UX/UI-дизайн и прототипирование",
    icon: "PenNib",
    stageIds: [],
    variants: buildDesignTemplateVariants(),
    teamIds: getTeamIdsForProposalType("design"),
    caseIds: ["case-alr-lawyers", "case-sk-group"],
    paymentScheduleId: "pay-1",
    paymentScheduleFormat: "fifty_fifty",
    minCost: 240_000,
    estimatedWeeks: 3,
    contentBlocks: {
      text: "block-2",
      awards: "block-9",
      "why-us": "block-1",
      included: "block-8",
      "special-offer": "block-special-offer-settings",
      articles: "block-10",
      contacts: "block-7",
    },
  }),
  withContentBlocks({
    id: "tpl-dev",
    name: "Разработка",
    type: "development",
    workFormat: "standard",
    description: "Frontend + Backend разработка",
    icon: "Code",
    stageIds: ["stage-launch"],
    teamIds: getTeamIdsForProposalType("development"),
    caseIds: ["case-cryptolabs", "case-robux"],
    paymentScheduleId: "pay-1",
    minCost: 80_000,
    estimatedWeeks: 1,
    contentBlocks: {
      text: "block-5",
      "why-us": "block-1",
      included: "block-8",
      "special-offer": "block-special-offer-settings",
      contacts: "block-7",
    },
  }),
  withContentBlocks({
    id: "tpl-full",
    name: "Дизайн + разработка",
    type: "design_development",
    workFormat: "exact_estimate",
    description: "Полный цикл от исследования до запуска",
    icon: "Stack",
    stageIds: [],
    variants: [buildFullCycleVariant()],
    teamIds: getTeamIdsForProposalType("design_development"),
    caseIds: ["case-rumberg", "case-pragmania", "case-sk-group"],
    paymentScheduleId: "pay-1",
    paymentScheduleFormat: "fifty_fifty",
    minCost: 400_000,
    estimatedWeeks: 5,
    contentBlocks: {
      text: "block-2",
      awards: "block-9",
      "why-us": "block-1",
      included: "block-8",
      "special-offer": "block-special-offer-settings",
      articles: "block-10",
      contacts: "block-7",
    },
  }),
];
