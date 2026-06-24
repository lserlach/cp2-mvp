/** Fixed payment schedule ids — kept separate from seed data to avoid circular imports. */
export const DEFAULT_PAYMENT_SCHEDULE_IDS = ["pay-1", "pay-4"] as const;

export type DefaultPaymentScheduleId = (typeof DEFAULT_PAYMENT_SCHEDULE_IDS)[number];

export function isDefaultPaymentScheduleId(id: string): id is DefaultPaymentScheduleId {
  return (DEFAULT_PAYMENT_SCHEDULE_IDS as readonly string[]).includes(id);
}

export function normalizePaymentScheduleId(id?: string | null): DefaultPaymentScheduleId {
  return id === "pay-4" ? "pay-4" : "pay-1";
}
