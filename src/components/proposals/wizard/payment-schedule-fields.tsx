"use client";

import { useMemo } from "react";
import type { PaymentScheduleFormat, ProposalStage } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  PAYMENT_SCHEDULE_FORMAT_LABELS,
  buildPaymentScheduleRows,
  createEmptyCustomPaymentRow,
  type CustomPaymentRow,
} from "@/lib/proposals/payment-schedule";
import { WIZARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Plus, Trash } from "@phosphor-icons/react";

interface PaymentScheduleFieldsProps {
  format: PaymentScheduleFormat;
  workStartDate: string;
  customRows: CustomPaymentRow[];
  stages: ProposalStage[];
  showWorkStartDate?: boolean;
  onFormatChange: (format: PaymentScheduleFormat) => void;
  onWorkStartDateChange: (value: string) => void;
  onCustomRowsChange: (rows: CustomPaymentRow[]) => void;
}

export function PaymentScheduleFields({
  format,
  workStartDate,
  customRows,
  stages,
  showWorkStartDate = true,
  onFormatChange,
  onWorkStartDateChange,
  onCustomRowsChange,
}: PaymentScheduleFieldsProps) {
  const previewRows = useMemo(
    () =>
      buildPaymentScheduleRows({
        format,
        workStartDate,
        stages,
        customRows,
      }),
    [format, workStartDate, stages, customRows]
  );

  const totalAmount = previewRows.reduce((sum, row) => sum + row.amount, 0);

  const updateCustomRow = (id: string, patch: Partial<CustomPaymentRow>) => {
    onCustomRowsChange(customRows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const addCustomRow = () => {
    onCustomRowsChange([...customRows, createEmptyCustomPaymentRow()]);
  };

  const removeCustomRow = (id: string) => {
    onCustomRowsChange(customRows.filter((row) => row.id !== id));
  };

  const addStageRow = (stage: ProposalStage) => {
    onCustomRowsChange([
      ...customRows,
      {
        ...createEmptyCustomPaymentRow(),
        amount: stage.cost,
        label: `Оплата за этап «${stage.name || "Этап"}»`,
      },
    ]);
  };

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-full bg-white p-0.5">
        {(Object.keys(PAYMENT_SCHEDULE_FORMAT_LABELS) as PaymentScheduleFormat[]).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onFormatChange(option)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium transition-colors",
              format === option
                ? "bg-[var(--accent-blue)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            {PAYMENT_SCHEDULE_FORMAT_LABELS[option]}
          </button>
        ))}
      </div>

      {format === "fifty_fifty" && (
        <p className="text-xs text-[var(--text-secondary)]">
          50% предоплата за этап, затем 50% постоплата за завершённый этап + 50% предоплата за следующий
        </p>
      )}

      {showWorkStartDate && (
        <FormField label="Дата начала работ" hint={WIZARD_FIELD_HINTS.workStartDate} className="rounded-[var(--radius-control)] bg-white p-3">
          <Input
            id="work-start-date"
            type="date"
            value={workStartDate}
            onChange={(e) => onWorkStartDateChange(e.target.value)}
          />
        </FormField>
      )}

      {format === "custom" && (
        <div className="space-y-3">
          <FormField label="Индивидуальный график" hint={WIZARD_FIELD_HINTS.customSchedule}>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button type="button" size="sm" variant="outline" onClick={addCustomRow}>
                <Plus className="size-4" />
                Добавить платёж
              </Button>
            </div>
          </FormField>

          {stages.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {stages.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => addStageRow(stage)}
                  className="rounded-full border border-dashed border-[var(--border-custom)] px-3 py-1 text-xs text-[var(--accent-blue)] hover:border-[var(--accent-blue)] hover:bg-[var(--accent-light)]"
                >
                  + {stage.name || "Этап"}
                </button>
              ))}
            </div>
          )}

          {customRows.length === 0 ? (
            <div className="rounded-[var(--radius-control)] bg-white px-4 py-6 text-center text-sm text-[var(--text-secondary)]">
              Добавьте строки с датой, суммой и описанием этапов
            </div>
          ) : (
            <div className="space-y-2">
              {customRows.map((row) => (
                <div
                  key={row.id}
                  className="grid gap-2 rounded-[var(--radius-control)] bg-white p-3 sm:grid-cols-[140px_140px_1fr_auto]"
                >
                  <FormField label="Дата" hint={WIZARD_FIELD_HINTS.paymentDate}>
                    <Input
                      type="date"
                      value={row.date}
                      onChange={(e) => updateCustomRow(row.id, { date: e.target.value })}
                    />
                  </FormField>
                  <FormField label="Сумма, ₽" hint={WIZARD_FIELD_HINTS.paymentAmount}>
                    <Input
                      type="number"
                      min={0}
                      step={1000}
                      value={row.amount || ""}
                      onChange={(e) => updateCustomRow(row.id, { amount: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  </FormField>
                  <FormField label="За что" hint={WIZARD_FIELD_HINTS.paymentPurpose}>
                    <Input
                      value={row.label}
                      onChange={(e) => updateCustomRow(row.id, { label: e.target.value })}
                      placeholder="Например: этап «Дизайн»"
                    />
                  </FormField>
                  <div className="flex items-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-[var(--text-secondary)] hover:text-destructive"
                      onClick={() => removeCustomRow(row.id)}
                      aria-label="Удалить платёж"
                    >
                      <Trash className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {previewRows.length > 0 && (
        <div className="space-y-2">
        <FormField label="График платежей" hint={WIZARD_FIELD_HINTS.paymentSchedule}>
          <div className="flex items-center justify-end gap-2">
            <span className="text-xs font-medium text-[var(--text-primary)]">
              Итого: {formatCurrency(totalAmount)}
            </span>
          </div>
        </FormField>
          <div className="overflow-hidden rounded-[var(--radius-control)] bg-white">
            <div className="grid grid-cols-[120px_1fr_120px] gap-3 px-3 py-2 text-xs font-medium text-[var(--text-secondary)]">
              <span>Дата</span>
              <span>Описание</span>
              <span className="text-right">Сумма</span>
            </div>
            {previewRows.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-[120px_1fr_120px] gap-3 border-t border-[var(--base-blue)]/40 px-3 py-2.5 text-sm"
              >
                <span className="text-[var(--text-primary)]">{formatDate(row.date)}</span>
                <span className="text-[var(--text-secondary)]">{row.label}</span>
                <span className="text-right font-medium text-[var(--text-primary)]">
                  {formatCurrency(row.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
