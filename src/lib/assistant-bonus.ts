import { format, isSameMonth, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import type { Deal } from "@/types";
import { DEMO_REFERENCE_DATE } from "@/config/demo-date";

export { DEMO_REFERENCE_DATE };
export const QUALIFIED_LEAD_BONUS_RUB = 500;
export const CLOSED_DEAL_COMMISSION_RATE = 0.02;

export interface AssistantBonusStats {
  qualifiedLeadsCount: number;
  closedDealsCount: number;
  closedDealsBudget: number;
  qualifiedLeadsBonus: number;
  closedDealsBonus: number;
  totalBonus: number;
  monthLabel: string;
}

function isInReferenceMonth(dateStr: string, referenceDate: Date): boolean {
  return isSameMonth(parseISO(dateStr), referenceDate);
}

export function calculateAssistantBonus(
  deals: Deal[],
  options?: {
    referenceDate?: Date;
    responsible?: string;
  }
): AssistantBonusStats {
  const referenceDate = options?.referenceDate ?? parseISO(DEMO_REFERENCE_DATE);
  const scopedDeals = options?.responsible
    ? deals.filter((d) => d.responsible === options.responsible)
    : deals;

  const qualifiedThisMonth = scopedDeals.filter(
    (d) => d.qualifiedAt && isInReferenceMonth(d.qualifiedAt, referenceDate)
  );

  const closedThisMonth = scopedDeals.filter(
    (d) =>
      d.status === "won" &&
      d.closedAt &&
      isInReferenceMonth(d.closedAt, referenceDate)
  );

  const closedDealsBudget = closedThisMonth.reduce(
    (sum, d) => sum + (d.budgetCalculated && d.budget ? d.budget : 0),
    0
  );

  const qualifiedLeadsBonus = qualifiedThisMonth.length * QUALIFIED_LEAD_BONUS_RUB;
  const closedDealsBonus = Math.round(closedDealsBudget * CLOSED_DEAL_COMMISSION_RATE);

  return {
    qualifiedLeadsCount: qualifiedThisMonth.length,
    closedDealsCount: closedThisMonth.length,
    closedDealsBudget,
    qualifiedLeadsBonus,
    closedDealsBonus,
    totalBonus: qualifiedLeadsBonus + closedDealsBonus,
    monthLabel: format(referenceDate, "LLLL yyyy", { locale: ru }).toLowerCase(),
  };
}
