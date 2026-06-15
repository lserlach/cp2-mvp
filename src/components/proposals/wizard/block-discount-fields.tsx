"use client";

import { formatCurrency } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface BlockDiscountFieldsProps {
  enabled: boolean;
  type: "percent" | "fixed";
  value: number;
  discountAmount: number;
  subtotal: number;
  onEnabledChange: (enabled: boolean) => void;
  onTypeChange: (type: "percent" | "fixed") => void;
  onValueChange: (value: number) => void;
}

export function BlockDiscountFields({
  enabled,
  type,
  value,
  discountAmount,
  subtotal,
  onEnabledChange,
  onTypeChange,
  onValueChange,
}: BlockDiscountFieldsProps) {
  return (
    <div className="app-surface-blue space-y-3 rounded-xl px-3 py-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">Скидка</p>
          <p className="text-xs text-[var(--text-secondary)]">К итоговой стоимости этапов</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="inline-flex rounded-full border border-[var(--border-custom)] bg-white/70 p-0.5">
            <button
              type="button"
              disabled={!enabled}
              onClick={() => onTypeChange("percent")}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                type === "percent"
                  ? "bg-[var(--accent-blue)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              Процент, %
            </button>
            <button
              type="button"
              disabled={!enabled}
              onClick={() => onTypeChange("fixed")}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                type === "fixed"
                  ? "bg-[var(--accent-blue)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              Сумма, ₽
            </button>
          </div>
          <Switch checked={enabled} onCheckedChange={(checked) => onEnabledChange(Boolean(checked))} />
        </div>
      </div>
      <div>
        <Label className="text-xs">{type === "percent" ? "Скидка, %" : "Скидка, ₽"}</Label>
        <Input
          type="number"
          min={0}
          max={type === "percent" ? 100 : undefined}
          step={type === "percent" ? 1 : 1000}
          value={value || ""}
          disabled={!enabled}
          onChange={(e) => onValueChange(Math.max(0, Number(e.target.value) || 0))}
          className="mt-1"
          placeholder={type === "percent" ? "10" : "50000"}
        />
      </div>
      {discountAmount > 0 && (
        <p className="text-xs text-[var(--success)]">
          Скидка −{formatCurrency(discountAmount)} от {formatCurrency(subtotal)}
        </p>
      )}
    </div>
  );
}
