import type { PaymentSchedule } from "@/types";

export const seedPaymentSchedules: PaymentSchedule[] = [
  {
    id: "pay-1",
    name: "50/50 по этапам",
    description: "50% предоплата за этап + 50% постоплата за этап",
    items: [
      { percent: 50, moment: "Предоплата за этап", conditions: "Перед началом этапа" },
      { percent: 50, moment: "Постоплата за этап", conditions: "После завершения этапа" },
    ],
  },
  {
    id: "pay-4",
    name: "Индивидуальный",
    description: "График с датами, суммами и этапами задаётся вручную",
    items: [{ percent: 100, moment: "По договорённости", conditions: "Индивидуальная таблица платежей" }],
  },
];
