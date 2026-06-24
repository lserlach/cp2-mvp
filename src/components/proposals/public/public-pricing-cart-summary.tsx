"use client";

import { formatCurrency } from "@/lib/format";
import { getGroupCostHeading, getGroupDurationHeading, type StageCostPrecision } from "@/lib/proposals/stage-pricing";
import type { ContactCard } from "@/types";
import { PublicProposalButton } from "@/components/proposals/public/public-proposal-button";
import { PublicContactLinksPopover } from "@/components/proposals/public/public-contact-links-popover";
import styles from "./public-pricing-cart-summary.module.css";

interface PublicPricingCartSummaryProps {
  totalCost: number;
  subtotalCost: number;
  discountAmount: number;
  totalDays: number;
  stageCostPrecision: StageCostPrecision;
  firstPaymentAmount?: number;
  firstPaymentLabel?: string;
  contacts?: ContactCard[];
  onBuyClick: () => void;
}

export function PublicPricingCartSummary({
  totalCost,
  subtotalCost,
  discountAmount,
  totalDays,
  stageCostPrecision,
  firstPaymentAmount,
  firstPaymentLabel,
  contacts = [],
  onBuyClick,
}: PublicPricingCartSummaryProps) {
  const costHeading = getGroupCostHeading(stageCostPrecision);
  const durationHeading = getGroupDurationHeading(stageCostPrecision);
  const hasFirstPayment = firstPaymentAmount != null && firstPaymentAmount > 0;

  return (
    <div className={styles.cart}>
      {hasFirstPayment ? (
        <>
          <div className={styles.dueNowSection}>
            <p className={styles.dueNowLabel}>К оплате для начала работ</p>
            <p className={styles.dueNowValue}>{formatCurrency(firstPaymentAmount)}</p>
            {firstPaymentLabel ? <p className={styles.dueNowHint}>{firstPaymentLabel}</p> : null}
          </div>

          <div className={styles.projectMeta}>
            <div className={styles.projectMetaRow}>
              <span className={styles.projectMetaLabel}>{costHeading}</span>
              <span className={styles.projectMetaValue}>{formatCurrency(totalCost)}</span>
            </div>
            {discountAmount > 0 ? (
              <>
                <div className={styles.projectMetaRow}>
                  <span className={styles.projectMetaLabel}>До скидки</span>
                  <span className={styles.projectMetaValueMuted}>{formatCurrency(subtotalCost)}</span>
                </div>
                <p className={styles.discount}>Скидка −{formatCurrency(discountAmount)}</p>
              </>
            ) : null}
            <div className={styles.projectMetaRow}>
              <span className={styles.projectMetaLabel}>{durationHeading}</span>
              <span className={styles.projectMetaValue}>{totalDays} раб. дней</span>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className={styles.totalSection}>
            <p className={styles.totalLabel}>{costHeading}</p>
            {discountAmount > 0 ? (
              <p className={styles.subtotal}>{formatCurrency(subtotalCost)}</p>
            ) : null}
            <p className={styles.totalValue}>{formatCurrency(totalCost)}</p>
            {discountAmount > 0 ? (
              <p className={styles.discount}>Скидка −{formatCurrency(discountAmount)}</p>
            ) : null}
          </div>
          <div className={styles.projectMetaRow}>
            <span className={styles.projectMetaLabel}>{durationHeading}</span>
            <span className={styles.projectMetaValue}>{totalDays} раб. дней</span>
          </div>
        </>
      )}

      <div className={styles.actions}>
        <PublicProposalButton className={styles.actionButton} onClick={onBuyClick}>
          Внести оплату
        </PublicProposalButton>
        <PublicContactLinksPopover contacts={contacts} className={styles.actionButton} />
      </div>
    </div>
  );
}
