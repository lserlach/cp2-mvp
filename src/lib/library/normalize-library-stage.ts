import type { LibraryStage } from "@/types";
import { DEFAULT_HOURLY_RATE } from "@/lib/proposals/stage-pricing";
import { resolveLibraryStageCost } from "@/lib/proposals/library-stage";

interface LegacyLibraryStage {
  id: string;
  name: string;
  description?: string;
  result?: string;
  durationDays?: number;
  cost?: number;
  costCalcMode?: LibraryStage["costCalcMode"];
  hourlyRate?: number;
  defaultDurationWeeks?: number;
  baseCost?: number;
}

export function normalizeLibraryStage(stage: LegacyLibraryStage): LibraryStage {
  const durationDays =
    stage.durationDays ??
    (stage.defaultDurationWeeks != null ? stage.defaultDurationWeeks * 5 : 0);
  const cost = stage.cost ?? stage.baseCost ?? 0;

  return {
    id: stage.id,
    name: stage.name,
    description: stage.description ?? "",
    result: stage.result ?? "",
    durationDays: Math.max(0, durationDays),
    cost: Math.max(0, cost),
    costCalcMode: stage.costCalcMode ?? "custom",
    hourlyRate: stage.hourlyRate ?? DEFAULT_HOURLY_RATE,
  };
}

export function finalizeLibraryStage(stage: LibraryStage): LibraryStage {
  const normalized = normalizeLibraryStage(stage);
  return {
    ...normalized,
    cost: resolveLibraryStageCost(
      normalized.durationDays,
      normalized.cost,
      normalized.costCalcMode ?? "custom",
      normalized.hourlyRate ?? DEFAULT_HOURLY_RATE
    ),
  };
}

export function mergeStagesWithSeed(persisted: LibraryStage[], seed: LibraryStage[]): LibraryStage[] {
  const seedIds = new Set(seed.map((stage) => stage.id));
  const customStages = persisted
    .map(normalizeLibraryStage)
    .filter((stage) => !seedIds.has(stage.id));

  return [...seed, ...customStages];
}
