"use client";

import type { ProposalStage } from "@/types";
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
}

function getStageCountLabel(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return "этап";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "этапа";
  return "этапов";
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
}: PublicPricingStagesProps) {
  const stageCount =
    stageGroups.length > 0
      ? stageGroups.reduce((sum, group) => sum + group.stages.length, 0)
      : flatStages.length;

  let stageIndex = 0;

  return (
    <div className={styles.layout}>
      <aside className={styles.aside}>
        <div>
          <h3 className={styles.title}>{title}</h3>
        </div>

        <p className={styles.lead}>
          {stageCount} {getStageCountLabel(stageCount)} — состав, сроки и результат каждого блока
          работ.
        </p>
      </aside>

      <div className={styles.stages}>
        {stageGroups.length > 0 ? (
          stageGroups.map((group) => {
            const groupPrecision = group.stageCostPrecision ?? defaultStageCostPrecision;

            return (
              <div key={group.id} className={styles.group}>
                {group.name ? <h4 className={styles.groupTitle}>{group.name}</h4> : null}

                <div className={styles.groupStages}>
                  {group.stages.map((stage) => {
                    const card = renderStageCard(stage, stageIndex, groupPrecision);
                    stageIndex += 1;
                    return card;
                  })}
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
            {flatStages.map((stage) => {
              const card = renderStageCard(stage, stageIndex, defaultStageCostPrecision);
              stageIndex += 1;
              return card;
            })}
          </div>
        )}

        {!showGroupSummaries && flatStages.length > 0 ? (
          <div className={styles.totals}>
            <PublicGroupSummary stages={flatStages} precision={defaultStageCostPrecision} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
