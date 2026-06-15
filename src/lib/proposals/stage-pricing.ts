import { generateId } from "@/lib/store-utils";
import type { ProposalStage } from "@/types";

export const DEFAULT_HOURLY_RATE = 2_000;
export const HOURS_PER_WORK_DAY = 8;

export type StageCostCalcMode = "hourly" | "custom";

export type StageCostPrecision = "approximate" | "exact";

export function getStageCostFieldLabel(precision: StageCostPrecision): string {
  return precision === "exact" ? "Стоимость" : "Примерная стоимость";
}

export function getStageCostTotalLabel(precision: StageCostPrecision): string {
  return getStageCostFieldLabel(precision);
}

export function getStageTimelineLabel(precision: StageCostPrecision): string {
  return precision === "exact" ? "Срок" : "Примерные сроки";
}

export function getTotalCostHeadingLabel(precision: StageCostPrecision): string {
  return precision === "exact" ? "Точные сроки и стоимость" : "Примерные сроки и стоимость";
}

export function getTotalDurationHeadingLabel(precision: StageCostPrecision): string {
  return precision === "exact" ? "Точные сроки" : "Примерные сроки";
}

export function getGroupDurationHeading(precision: StageCostPrecision): string {
  return precision === "exact" ? "Общие сроки" : "Общие примерные сроки";
}

export function getGroupCostHeading(precision: StageCostPrecision): string {
  return precision === "exact" ? "Общая стоимость" : "Общая примерная стоимость";
}

export function getStageWorkDays(stage: ProposalStage): number {
  if (stage.durationDays != null) return Math.max(0, stage.durationDays);
  return Math.max(0, stage.durationWeeks * 5);
}

export function setStageWorkDays(stage: ProposalStage, days: number): ProposalStage {
  const durationDays = Math.max(0, days);
  return {
    ...stage,
    durationDays,
    durationWeeks: Math.max(1, Math.round(durationDays / 5) || 1),
  };
}

export function calcStageCostFromRate(stage: ProposalStage, hourlyRate: number): number {
  return getStageWorkDays(stage) * HOURS_PER_WORK_DAY * hourlyRate;
}

export function applyHourlyRateToStages(stages: ProposalStage[], hourlyRate: number): ProposalStage[] {
  return stages.map((stage) => ({
    ...stage,
    cost: calcStageCostFromRate(stage, hourlyRate),
  }));
}

export function createEmptyStage(order: number): ProposalStage {
  return {
    id: generateId("ps"),
    order,
    name: "",
    description: "",
    result: "",
    durationWeeks: 2,
    durationDays: 10,
    cost: 0,
    team: [],
    dependsOnPrevious: order > 0,
  };
}

export function sumStageCost(stages: ProposalStage[]): number {
  return stages.reduce((sum, stage) => sum + stage.cost, 0);
}

export function sumStageWeeks(stages: ProposalStage[]): number {
  return stages.reduce((sum, stage) => sum + stage.durationWeeks, 0);
}

export function sumStageDays(stages: ProposalStage[]): number {
  return stages.reduce((sum, stage) => sum + getStageWorkDays(stage), 0);
}

export function calcDiscountAmount(
  subtotal: number,
  type: "percent" | "fixed",
  value: number
): number {
  if (value <= 0 || subtotal <= 0) return 0;
  if (type === "percent") {
    return Math.round(subtotal * (Math.min(100, value) / 100));
  }
  return Math.min(subtotal, Math.round(value));
}

export interface PricingTotals {
  subtotal: number;
  discountAmount: number;
  total: number;
}

export function calcPricingTotals(
  stages: ProposalStage[],
  discount?: { type: "percent" | "fixed"; value: number } | null
): PricingTotals {
  const subtotal = sumStageCost(stages);
  if (!discount || discount.value <= 0) {
    return { subtotal, discountAmount: 0, total: subtotal };
  }
  const discountAmount = calcDiscountAmount(subtotal, discount.type, discount.value);
  return { subtotal, discountAmount, total: Math.max(0, subtotal - discountAmount) };
}

export function getProposalTotalDays(proposal: {
  stages: ProposalStage[];
  totalDurationDays?: number;
  totalDurationWeeks: number;
}): number {
  if (proposal.stages.length > 0) return sumStageDays(proposal.stages);
  if (proposal.totalDurationDays != null) return proposal.totalDurationDays;
  return proposal.totalDurationWeeks * 5;
}
