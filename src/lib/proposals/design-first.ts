import { generateId } from "@/lib/store-utils";
import type { ProposalStage } from "@/types";

export type DesignFirstPackage = 240 | 320 | 400;

export const DESIGN_FIRST_DAY_RATE = 16_000;

const STAGE_DEFS = [
  {
    name: "UX-макеты",
    description: "Wireframes, пользовательские сценарии и структура экранов",
    result: "UX-макеты и карта экранов",
  },
  {
    name: "UI-макеты",
    description: "Визуальный дизайн, UI-kit и адаптивные макеты",
    result: "Figma-макеты всех экранов",
  },
  {
    name: "Кликабельные прототипы и ТЗ",
    description: "Интерактивный прототип и техническое задание для разработки",
    result: "Кликабельный прототип и ТЗ",
  },
] as const;

export const DESIGN_FIRST_PACKAGES: Record<
  DesignFirstPackage,
  { label: string; totalCost: number; stageDays: [number, number, number] }
> = {
  240: { label: "240 000 ₽", totalCost: 240_000, stageDays: [5, 5, 5] },
  320: { label: "320 000 ₽", totalCost: 320_000, stageDays: [5, 10, 5] },
  400: { label: "400 000 ₽", totalCost: 400_000, stageDays: [10, 10, 5] },
};

export function buildDesignFirstStages(pkg: DesignFirstPackage): ProposalStage[] {
  const config = DESIGN_FIRST_PACKAGES[pkg];

  return STAGE_DEFS.map((stage, index) => {
    const days = config.stageDays[index];

    return {
      id: generateId("ps"),
      order: index,
      name: stage.name,
      description: stage.description,
      result: stage.result,
      durationWeeks: Math.max(1, Math.round(days / 5)),
      durationDays: days,
      cost: days * DESIGN_FIRST_DAY_RATE,
      team: ["Стрельченко Софья", "Подгорный Никита"],
      dependsOnPrevious: index > 0,
    };
  });
}

export function getDesignFirstTotalDays(pkg: DesignFirstPackage): number {
  return DESIGN_FIRST_PACKAGES[pkg].stageDays.reduce((sum, days) => sum + days, 0);
}
