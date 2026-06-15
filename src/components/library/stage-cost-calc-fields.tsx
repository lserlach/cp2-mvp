"use client";

import {
  calcStageCostFromRate,
  DEFAULT_HOURLY_RATE,
  HOURS_PER_WORK_DAY,
  type StageCostCalcMode,
} from "@/lib/proposals/stage-pricing";
import type { ProposalStage } from "@/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface StageCostCalcFieldsProps {
  durationDays: number;
  cost: number;
  costCalcMode: StageCostCalcMode;
  hourlyRate: number;
  onDurationDaysChange: (days: number) => void;
  onCostChange: (cost: number) => void;
  onCostCalcModeChange: (mode: StageCostCalcMode) => void;
  onHourlyRateChange: (rate: number) => void;
}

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

export function StageCostCalcFields({
  durationDays,
  cost,
  costCalcMode,
  hourlyRate,
  onDurationDaysChange,
  onCostChange,
  onCostCalcModeChange,
  onHourlyRateChange,
}: StageCostCalcFieldsProps) {
  const isHourly = costCalcMode === "hourly";

  const setDurationDays = (days: number) => {
    const nextDays = Math.max(0, days);
    onDurationDaysChange(nextDays);
    if (isHourly) {
      onCostChange(calcStageCostFromRate(toStageStub(nextDays), hourlyRate));
    }
  };

  const setHourlyRate = (rate: number) => {
    const nextRate = Math.max(0, rate);
    onHourlyRateChange(nextRate);
    if (isHourly) {
      onCostChange(calcStageCostFromRate(toStageStub(durationDays), nextRate));
    }
  };

  const setCostCalcMode = (mode: StageCostCalcMode) => {
    onCostCalcModeChange(mode);
    if (mode === "hourly") {
      onCostChange(calcStageCostFromRate(toStageStub(durationDays), hourlyRate));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--base-blue)] px-3 py-3">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">Автоматический просчёт</p>
          <p className="text-xs text-[var(--text-secondary)]">
            {isHourly
              ? `${durationDays} дн. × ${HOURS_PER_WORK_DAY} ч × ставка`
              : "Стоимость задаётся вручную"}
          </p>
        </div>
        <Switch checked={isHourly} onCheckedChange={(checked) => setCostCalcMode(checked ? "hourly" : "custom")} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>Срок, раб. дней</Label>
          <Input
            type="number"
            min={0}
            value={durationDays}
            onChange={(e) => setDurationDays(Number(e.target.value) || 0)}
          />
        </div>
        <div className="space-y-2">
          <Label>Стоимость, ₽</Label>
          <Input
            type="number"
            min={0}
            value={cost}
            readOnly={isHourly}
            disabled={isHourly}
            onChange={(e) => onCostChange(Math.max(0, Number(e.target.value) || 0))}
            className={cn(isHourly && "bg-[var(--bg-app)] text-[var(--text-secondary)]")}
          />
        </div>
      </div>

      {isHourly && (
        <div className="space-y-2">
          <Label>Ставка, ₽/час</Label>
          <Input
            type="number"
            min={0}
            step={100}
            value={hourlyRate}
            onChange={(e) => setHourlyRate(Number(e.target.value) || 0)}
          />
        </div>
      )}
    </div>
  );
}

export const DEFAULT_STAGE_FORM_COST = {
  costCalcMode: "custom" as StageCostCalcMode,
  hourlyRate: DEFAULT_HOURLY_RATE,
};
