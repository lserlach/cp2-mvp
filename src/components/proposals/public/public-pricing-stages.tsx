"use client";

import { useMemo, useState } from "react";
import type { PaymentScheduleFormat, ProposalStage, ContactCard } from "@/types";
import type { CustomPaymentRow } from "@/lib/proposals/payment-schedule";
import { buildPaymentScheduleRows } from "@/lib/proposals/payment-schedule";
import { formatCurrency } from "@/lib/format";
import {
  getGroupCostHeading,
  getGroupDurationHeading,
  getStageCostFieldLabel,
  getStageTimelineLabel,
  sumStageCost,
  sumStageDays,
  type StageCostPrecision,
} from "@/lib/proposals/stage-pricing";
import { PublicStageCard } from "@/components/proposals/public/public-stage-card";
import { PublicPricingCartSummary } from "@/components/proposals/public/public-pricing-cart-summary";
import { PublicPricingCheckoutDialog } from "@/components/proposals/public/public-pricing-checkout-dialog";
import styles from "./public-pricing-stages.module.css";

interface PricingStageGroup {
  id: string;
  name: string;
  stages: ProposalStage[];
  stageCostPrecision?: StageCostPrecision;
}

interface PublicPricingStagesProps {
  title: string;
  stageGroups: PricingStageGroup[];
  flatStages: ProposalStage[];
  defaultStageCostPrecision: StageCostPrecision;
  showGroupSummaries: boolean;
  totalCost: number;
  subtotalCost: number;
  discountAmount: number;
  totalDays: number;
  proposalTitle: string;
  proposalSlug: string;
  workStartDate?: string;
  paymentScheduleFormat?: PaymentScheduleFormat;
  customPaymentRows?: CustomPaymentRow[];
  contacts?: ContactCard[];
}

function PublicGroupSummary({
  stages,
  precision,
}: {
  stages: ProposalStage[];
  precision: StageCostPrecision;
}) {
  const days = sumStageDays(stages);
  const cost = sumStageCost(stages);

  return (
    <div className={styles.groupSummary}>
      <div className={styles.groupSummaryItem}>
        <span className={styles.groupSummaryLabel}>{getGroupDurationHeading(precision)}</span>
        <p className={styles.groupSummaryValue}>
          {days}
          <span className={styles.groupSummaryUnit}>раб. дней</span>
        </p>
      </div>

      <div className={styles.groupSummaryDivider} aria-hidden />

      <div className={`${styles.groupSummaryItem} ${styles.groupSummaryItemEnd}`}>
        <span className={styles.groupSummaryLabel}>{getGroupCostHeading(precision)}</span>
        <p className={styles.groupSummaryValue}>
          {formatCurrency(cost).replace(/\s*₽$/, "")}
          <span className={styles.groupSummaryUnit}>₽</span>
        </p>
      </div>
    </div>
  );
}

function renderStageCard(
  stage: ProposalStage,
  index: number,
  stageCostPrecision: StageCostPrecision
) {
  return (
    <PublicStageCard
      key={stage.id ?? index}
      stage={stage}
      index={index}
      stageCostLabel={getStageCostFieldLabel(stageCostPrecision)}
      stageTimelineLabel={getStageTimelineLabel(stageCostPrecision)}
      layout="timeline"
    />
  );
}

export function PublicPricingStages({
  title,
  stageGroups,
  flatStages,
  defaultStageCostPrecision,
  showGroupSummaries,
  totalCost,
  subtotalCost,
  discountAmount,
  totalDays,
  proposalTitle,
  proposalSlug,
  workStartDate,
  paymentScheduleFormat,
  customPaymentRows,
  contacts = [],
}: PublicPricingStagesProps) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const checkoutStages = useMemo(() => {
    if (stageGroups.length > 0) {
      return stageGroups.flatMap((group) => group.stages);
    }
    return flatStages;
  }, [flatStages, stageGroups]);

  const paymentSchedule = useMemo(
    () =>
      buildPaymentScheduleRows({
        format: paymentScheduleFormat ?? "fifty_fifty",
        workStartDate: workStartDate ?? "",
        stages: checkoutStages,
        customRows: customPaymentRows ?? [],
      }),
    [checkoutStages, customPaymentRows, paymentScheduleFormat, workStartDate]
  );

  const firstPayment = paymentSchedule[0];

  const stageIndexById = useMemo(() => {
    const indexById = new Map<string, number>();
    let index = 0;

    if (stageGroups.length > 0) {
      for (const group of stageGroups) {
        for (const stage of group.stages) {
          indexById.set(stage.id, index);
          index += 1;
        }
      }
      return indexById;
    }

    flatStages.forEach((stage, stageIndex) => {
      indexById.set(stage.id, stageIndex);
    });

    return indexById;
  }, [flatStages, stageGroups]);

  return (
    <>
      <div className={styles.layout}>
        <div className={styles.main}>
          <header className={styles.header}>
            <h3 className={styles.title}>{title}</h3>
          </header>

          <div className={styles.stages}>
            {stageGroups.length > 0 ? (
              stageGroups.map((group) => {
                const groupPrecision = group.stageCostPrecision ?? defaultStageCostPrecision;

                return (
                  <div key={group.id} className={styles.group}>
                    {group.name ? <h4 className={styles.groupTitle}>{group.name}</h4> : null}

                    <div className={styles.groupStages}>
                      {group.stages.map((stage) =>
                        renderStageCard(stage, stageIndexById.get(stage.id) ?? 0, groupPrecision)
                      )}
                    </div>

                    {showGroupSummaries && group.stages.length > 0 ? (
                      <div className={styles.summary}>
                        <PublicGroupSummary stages={group.stages} precision={groupPrecision} />
                      </div>
                    ) : null}
                  </div>
                );
              })
            ) : (
              <div className={styles.groupStages}>
                {flatStages.map((stage) =>
                  renderStageCard(
                    stage,
                    stageIndexById.get(stage.id) ?? 0,
                    defaultStageCostPrecision
                  )
                )}
              </div>
            )}
          </div>
        </div>

        <aside className={styles.cart}>
          <PublicPricingCartSummary
            totalCost={totalCost}
            subtotalCost={subtotalCost}
            discountAmount={discountAmount}
            totalDays={totalDays}
            stageCostPrecision={defaultStageCostPrecision}
            firstPaymentAmount={firstPayment?.amount}
            firstPaymentLabel={firstPayment?.label}
            contacts={contacts}
            onBuyClick={() => setCheckoutOpen(true)}
          />
        </aside>
      </div>

      <PublicPricingCheckoutDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        proposalSlug={proposalSlug}
        proposalTitle={proposalTitle}
        totalCost={totalCost}
        stages={checkoutStages}
        workStartDate={workStartDate}
        paymentScheduleFormat={paymentScheduleFormat}
        customPaymentRows={customPaymentRows}
      />
    </>
  );
}
