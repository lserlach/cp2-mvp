"use client";

import { formatCurrency } from "@/lib/format";
import { WIZARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface BlockDiscountFieldsProps {
  type: "percent" | "fixed";
  value: number;
  discountAmount: number;
  subtotal: number;
  onTypeChange: (type: "percent" | "fixed") => void;
  onValueChange: (value: number) => void;
}

export function BlockDiscountFields({
  type,
  value,
  discountAmount,
  subtotal,
  onTypeChange,
  onValueChange,
}: BlockDiscountFieldsProps) {
  return (
    <div className="app-surface-blue space-y-3 rounded-xl px-3 py-3">
      <div>
        <p className="text-sm font-medium text-[var(--text-primary)]">Скидка</p>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">К итоговой стоимости этапов</p>
      </div>

      <div className="inline-flex rounded-full border border-[var(--border-custom)] bg-white/70 p-0.5">
        <button
          type="button"
          onClick={() => onTypeChange("percent")}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium transition-colors",
            type === "percent"
              ? "bg-[var(--accent-blue)] text-white"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          Процент, %
        </button>
        <button
          type="button"
          onClick={() => onTypeChange("fixed")}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium transition-colors",
            type === "fixed"
              ? "bg-[var(--accent-blue)] text-white"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          Сумма, ₽
        </button>
      </div>

      <FormField
        label={type === "percent" ? "Скидка, %" : "Скидка, ₽"}
        hint={type === "percent" ? WIZARD_FIELD_HINTS.discountPercent : WIZARD_FIELD_HINTS.discountFixed}
      >
        <Input
          type="number"
          min={0}
          max={type === "percent" ? 100 : undefined}
          step={type === "percent" ? 1 : 1000}
          value={value || ""}
          onChange={(e) => onValueChange(Math.max(0, Number(e.target.value) || 0))}
          className="mt-1"
          placeholder={type === "percent" ? "10" : "50000"}
        />
      </FormField>

      {discountAmount > 0 && (
        <p className="text-xs text-[var(--success)]">
          Скидка −{formatCurrency(discountAmount)} от {formatCurrency(subtotal)}
        </p>
      )}
    </div>
  );
}
