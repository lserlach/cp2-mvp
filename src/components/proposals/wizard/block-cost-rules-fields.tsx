"use client";

import type { StageCostCalcMode, StageCostPrecision } from "@/lib/proposals/stage-pricing";
import { STAGE_FIELD_HINTS, WIZARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { BlockDiscountFields } from "./block-discount-fields";
import { StageCostPrecisionToggle } from "./stage-cost-precision-toggle";

interface BlockDiscountConfig {
  type: "percent" | "fixed";
  value: number;
  discountAmount: number;
  subtotal: number;
  onTypeChange: (type: "percent" | "fixed") => void;
  onValueChange: (value: number) => void;
}

interface BlockCostRulesFieldsProps {
  stageCostCalcMode: StageCostCalcMode;
  stageCostPrecision: StageCostPrecision;
  hourlyRate: number;
  onCostCalcModeChange: (mode: StageCostCalcMode) => void;
  onHourlyRateChange: (rate: number) => void;
  onPrecisionChange: (precision: StageCostPrecision) => void;
  discount?: BlockDiscountConfig;
}

export function BlockCostRulesFields({
  stageCostCalcMode,
  stageCostPrecision,
  hourlyRate,
  onCostCalcModeChange,
  onHourlyRateChange,
  onPrecisionChange,
  discount,
}: BlockCostRulesFieldsProps) {
  return (
    <div className="space-y-3 sm:col-span-2">
      <h4 className="text-sm font-semibold text-[var(--text-primary)]">Правила расчёта блока</h4>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="app-surface-blue space-y-3 rounded-xl px-3 py-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">Автоматический просчёт</p>
              <p className="text-xs text-[var(--text-secondary)]">Стоимость этапов по ставке за час</p>
            </div>
            <Switch
              checked={stageCostCalcMode === "hourly"}
              onCheckedChange={(checked) => onCostCalcModeChange(checked ? "hourly" : "custom")}
            />
          </div>
          <FormField label="Ставка, ₽/час" hint={STAGE_FIELD_HINTS.hourlyRate}>
            <Input
              type="number"
              min={0}
              step={100}
              value={hourlyRate}
              disabled={stageCostCalcMode !== "hourly"}
              onChange={(e) => onHourlyRateChange(Number(e.target.value) || 0)}
            />
          </FormField>
        </div>
        {discount ? (
          <BlockDiscountFields {...discount} />
        ) : (
          <StageCostPrecisionToggle precision={stageCostPrecision} onChange={onPrecisionChange} />
        )}
        {discount && (
          <div className="sm:col-span-2">
            <StageCostPrecisionToggle precision={stageCostPrecision} onChange={onPrecisionChange} />
          </div>
        )}
      </div>
    </div>
  );
}
