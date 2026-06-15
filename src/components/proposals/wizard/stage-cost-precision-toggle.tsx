"use client";

import type { StageCostPrecision } from "@/lib/proposals/stage-pricing";
import { Switch } from "@/components/ui/switch";

interface StageCostPrecisionToggleProps {
  precision: StageCostPrecision;
  onChange: (precision: StageCostPrecision) => void;
}

export function StageCostPrecisionToggle({ precision, onChange }: StageCostPrecisionToggleProps) {
  const isExact = precision === "exact";

  return (
    <div className="space-y-3 rounded-xl bg-[var(--base-blue)] px-3 py-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">Точные сроки и стоимость</p>
          <p className="text-xs text-[var(--text-secondary)]">
            {isExact
              ? "В КП будут указаны точные сроки и стоимость, а не приблизительные"
              : "В КП будут указаны приблизительные сроки и стоимость"}
          </p>
        </div>
        <Switch
          checked={isExact}
          onCheckedChange={(checked) => onChange(checked ? "exact" : "approximate")}
        />
      </div>
    </div>
  );
}
