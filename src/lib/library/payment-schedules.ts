import { seedPaymentSchedules } from "@/data/seed/payment-schedules";
import type { PaymentSchedule } from "@/types";
import {
  DEFAULT_PAYMENT_SCHEDULE_IDS,
  type DefaultPaymentScheduleId,
  isDefaultPaymentScheduleId,
  normalizePaymentScheduleId,
} from "@/lib/library/payment-schedule-ids";

export {
  DEFAULT_PAYMENT_SCHEDULE_IDS,
  type DefaultPaymentScheduleId,
  isDefaultPaymentScheduleId,
  normalizePaymentScheduleId,
};

/** Fixed payment schedules available in the library. */
export const defaultPaymentSchedules = seedPaymentSchedules;

const seedPaymentSchedulesById = Object.fromEntries(
  seedPaymentSchedules.map((schedule) => [schedule.id, schedule])
) as Record<DefaultPaymentScheduleId, PaymentSchedule>;

export function filterDefaultPaymentSchedules(schedules: PaymentSchedule[]): PaymentSchedule[] {
  const byId = new Map(schedules.map((schedule) => [schedule.id, schedule]));
  return DEFAULT_PAYMENT_SCHEDULE_IDS.map((id) => byId.get(id) ?? seedPaymentSchedulesById[id]);
}
