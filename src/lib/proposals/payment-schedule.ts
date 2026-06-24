import { addDays, format, parseISO, startOfDay } from "date-fns";
import { getStageWorkDays } from "@/lib/proposals/stage-pricing";
import type { PaymentScheduleFormat, ProposalStage } from "@/types";
import { generateId } from "@/lib/store-utils";
import { normalizePaymentScheduleId } from "@/lib/library/payment-schedule-ids";

export interface CustomPaymentRow {
  id: string;
  date: string;
  amount: number;
  label: string;
}

export interface PaymentScheduleRow {
  id: string;
  date: string;
  amount: number;
  label: string;
}

export interface StageTimelineSegment {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  order: number;
}

export function buildStageTimelineSegments(
  stages: ProposalStage[],
  workStartDate: string
): StageTimelineSegment[] {
  if (!workStartDate || stages.length === 0) return [];

  const sorted = [...stages].sort((a, b) => a.order - b.order);
  let elapsedDays = 0;

  return sorted.map((stage, index) => {
    const durationDays = getStageWorkDays(stage);
    const startDate =
      index === 0 ? workStartDate : addWorkingDays(workStartDate, elapsedDays);
    elapsedDays += durationDays;
    const endDate = addWorkingDays(workStartDate, elapsedDays);

    return {
      id: stage.id ?? `stage-${index}`,
      name: stage.name || `Этап ${index + 1}`,
      startDate,
      endDate,
      durationDays,
      order: index,
    };
  });
}

export const PAYMENT_SCHEDULE_FORMAT_LABELS: Record<PaymentScheduleFormat, string> = {
  fifty_fifty: "50/50 по этапам",
  custom: "Индивидуальный",
};

export function isWeekendDate(date: string): boolean {
  if (!date) return false;
  const day = startOfDay(parseISO(date)).getDay();
  return day === 0 || day === 6;
}

export function isPastWorkStartDate(date: string, referenceDate: Date = startOfDay(new Date())): boolean {
  if (!date) return false;
  return startOfDay(parseISO(date)) < startOfDay(referenceDate);
}

export function isWorkStartDateSelectable(
  date: string,
  referenceDate: Date = startOfDay(new Date())
): boolean {
  return !isWeekendDate(date) && !isPastWorkStartDate(date, referenceDate);
}

export function normalizeWorkStartDate(date: string, referenceDate: Date = startOfDay(new Date())): string {
  if (!date) return date;

  let current = startOfDay(parseISO(date));
  const today = startOfDay(referenceDate);

  if (current < today) {
    current = today;
  }

  while (current.getDay() === 0 || current.getDay() === 6) {
    current = addDays(current, 1);
  }

  return format(current, "yyyy-MM-dd");
}

export function addWorkingDays(startDate: string, workingDays: number): string {
  if (!startDate) return "";
  let current = startOfDay(parseISO(startDate));
  if (workingDays <= 0) {
    return format(current, "yyyy-MM-dd");
  }

  let remaining = workingDays;
  while (remaining > 0) {
    current = addDays(current, 1);
    const day = current.getDay();
    if (day !== 0 && day !== 6) {
      remaining -= 1;
    }
  }

  return format(current, "yyyy-MM-dd");
}

export function buildFiftyFiftyPaymentSchedule(
  stages: ProposalStage[],
  workStartDate: string
): PaymentScheduleRow[] {
  const sorted = [...stages].sort((a, b) => a.order - b.order);
  if (sorted.length === 0 || !workStartDate) return [];

  const rows: PaymentScheduleRow[] = [];
  let elapsedDays = 0;

  rows.push({
    id: generateId("pay-row"),
    date: workStartDate,
    amount: Math.round(sorted[0].cost * 0.5),
    label: `50% предоплата за этап «${sorted[0].name || "Этап 1"}»`,
  });

  for (let index = 1; index < sorted.length; index += 1) {
    const previous = sorted[index - 1];
    const current = sorted[index];
    elapsedDays += getStageWorkDays(previous);

    rows.push({
      id: generateId("pay-row"),
      date: addWorkingDays(workStartDate, elapsedDays),
      amount: Math.round(previous.cost * 0.5 + current.cost * 0.5),
      label: `50% постоплата за этап «${previous.name || `Этап ${index}`}» + 50% предоплата за этап «${current.name || `Этап ${index + 1}`}»`,
    });
  }

  const lastStage = sorted[sorted.length - 1];
  elapsedDays += getStageWorkDays(lastStage);

  rows.push({
    id: generateId("pay-row"),
    date: addWorkingDays(workStartDate, elapsedDays),
    amount: Math.round(lastStage.cost * 0.5),
    label: `50% постоплата за этап «${lastStage.name || `Этап ${sorted.length}`}»`,
  });

  return rows;
}

export function buildCustomPaymentSchedule(customRows: CustomPaymentRow[]): PaymentScheduleRow[] {
  return customRows
    .filter((row) => row.date && row.amount > 0)
    .map((row) => ({
      id: row.id,
      date: row.date,
      amount: Math.round(row.amount),
      label: row.label.trim() || "Платёж",
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function buildPaymentScheduleRows(params: {
  format: PaymentScheduleFormat;
  workStartDate: string;
  stages: ProposalStage[];
  customRows: CustomPaymentRow[];
}): PaymentScheduleRow[] {
  if (params.format === "custom") {
    return buildCustomPaymentSchedule(params.customRows);
  }
  return buildFiftyFiftyPaymentSchedule(params.stages, params.workStartDate);
}

export function buildPaymentBlockContent(params: {
  format: PaymentScheduleFormat;
  workStartDate: string;
  stages: ProposalStage[];
  customRows: CustomPaymentRow[];
}): Record<string, unknown> {
  return {
    format: params.format,
    workStartDate: params.workStartDate,
    rows: buildPaymentScheduleRows(params),
    stages: params.stages,
  };
}

export function resolvePaymentBlockRows(params: {
  content: Record<string, unknown>;
  stages: ProposalStage[];
  workStartDate?: string;
  paymentScheduleFormat?: PaymentScheduleFormat;
  customRows?: CustomPaymentRow[];
}): {
  rows: PaymentScheduleRow[];
  workStartDate: string;
  format: PaymentScheduleFormat;
} {
  const legacyScheduleId = params.content.scheduleId as string | undefined;
  const workStartDate =
    (params.content.workStartDate as string | undefined) ||
    params.workStartDate ||
    defaultWorkStartDate();
  const format =
    (params.content.format as PaymentScheduleFormat | undefined) ||
    params.paymentScheduleFormat ||
    resolvePaymentScheduleFormatFromLegacy(legacyScheduleId);
  const stages = (params.content.stages as ProposalStage[] | undefined) || params.stages;
  const customRows =
    (params.content.customRows as CustomPaymentRow[] | undefined) || params.customRows || [];

  const contentRows = params.content.rows as PaymentScheduleRow[] | undefined;
  if (contentRows && contentRows.length > 0) {
    return { rows: contentRows, workStartDate, format };
  }

  return {
    rows: buildPaymentScheduleRows({ format, workStartDate, stages, customRows }),
    workStartDate,
    format,
  };
}

export function resolvePaymentScheduleFormatFromLegacy(paymentScheduleId?: string): PaymentScheduleFormat {
  return normalizePaymentScheduleId(paymentScheduleId) === "pay-4" ? "custom" : "fifty_fifty";
}

export function defaultWorkStartDate(): string {
  return normalizeWorkStartDate(format(addDays(startOfDay(new Date()), 7), "yyyy-MM-dd"));
}

export function createEmptyCustomPaymentRow(): CustomPaymentRow {
  return {
    id: generateId("pay-custom"),
    date: defaultWorkStartDate(),
    amount: 0,
    label: "",
  };
}
