import { generateId } from "@/lib/store-utils";
import {
  calcStageCostFromRate,
  DEFAULT_HOURLY_RATE,
  type StageCostCalcMode,
} from "@/lib/proposals/stage-pricing";
import type { LibraryStage, ProposalStage } from "@/types";

function toStageStub(durationDays: number): ProposalStage {
  return {
    id: "stub",
    order: 0,
    name: "",
    description: "",
    result: "",
    durationDays,
    durationWeeks: Math.max(1, Math.round(durationDays / 5) || 1),
    cost: 0,
    team: [],
    dependsOnPrevious: false,
  };
}

export function resolveLibraryStageCost(
  durationDays: number,
  cost: number,
  costCalcMode: StageCostCalcMode = "custom",
  hourlyRate: number = DEFAULT_HOURLY_RATE
): number {
  if (costCalcMode === "hourly") {
    return calcStageCostFromRate(toStageStub(durationDays), hourlyRate);
  }
  return cost;
}

export function libraryStageToProposalStage(
  libraryStage: LibraryStage,
  order: number,
  options?: { dependsOnPrevious?: boolean }
): ProposalStage {
  const durationDays = Math.max(0, libraryStage.durationDays);

  return {
    id: generateId("ps"),
    order,
    name: libraryStage.name,
    description: libraryStage.description,
    result: libraryStage.result,
    durationDays,
    durationWeeks: Math.max(1, Math.round(durationDays / 5) || 1),
    cost: libraryStage.cost,
    team: [],
    dependsOnPrevious: options?.dependsOnPrevious ?? order > 0,
  };
}

export function proposalStageFromLibrary(
  libraryStage: LibraryStage,
  order: number,
  costCalcMode: "hourly" | "custom",
  hourlyRate: number,
  calcCostFromRate: (stage: ProposalStage, rate: number) => number
): ProposalStage {
  const stage = libraryStageToProposalStage(libraryStage, order);
  if (costCalcMode === "hourly") {
    return { ...stage, cost: calcCostFromRate(stage, hourlyRate) };
  }
  return stage;
}
