"use client";

import { useId, useState } from "react";
import type { ProposalStage } from "@/types";
import { formatCurrency } from "@/lib/format";
import { getStageWorkDays } from "@/lib/proposals/stage-pricing";
import { CaretDown } from "@phosphor-icons/react";
import styles from "./public-stage-card.module.css";

interface PublicStageCardProps {
  stage: ProposalStage;
  index: number;
  stageCostLabel: string;
  stageTimelineLabel: string;
  layout?: "default" | "timeline";
}

interface CollapsibleSectionProps {
  title: string;
  content: string;
  panelClassName?: string;
  defaultOpen?: boolean;
}

function CollapsibleSection({
  title,
  content,
  panelClassName,
  defaultOpen = false,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  if (!content.trim()) {
    return null;
  }

  return (
    <div className={`${styles.section} ${open ? styles.sectionOpen : ""}`}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={styles.toggleLabel}>{title}</span>
        <span className={styles.iconWrap} aria-hidden>
          <CaretDown
            className={`${styles.toggleIcon} ${open ? styles.toggleIconOpen : ""}`}
            size={16}
            weight="bold"
          />
        </span>
      </button>

      <div
        id={panelId}
        className={`${styles.panel} ${open ? styles.panelOpen : ""}`}
        aria-hidden={!open}
      >
        <div className={`${styles.panelContent} ${panelClassName ?? ""}`}>
          <p className={styles.panelInner}>{content}</p>
        </div>
      </div>
    </div>
  );
}

export function PublicStageCard({
  stage,
  index,
  stageCostLabel,
  stageTimelineLabel,
  layout = "default",
}: PublicStageCardProps) {
  const workDays = getStageWorkDays(stage);

  return (
    <article className={`${styles.card} ${layout === "timeline" ? styles.cardTimeline : ""}`}>
      <div className={styles.badge}>Этап №{index + 1}</div>

      <div className={styles.content}>
        <h4 className={styles.title}>{stage.name}</h4>

        <div className={styles.divider} aria-hidden />

        <div className={styles.meta}>
          <div className={styles.metaRow}>
            <span className={styles.metaLabel}>{stageCostLabel}:</span>
            <span className={styles.metaValue}>{formatCurrency(stage.cost)}</span>
          </div>
          <div className={styles.metaRow}>
            <span className={styles.metaLabel}>{stageTimelineLabel}:</span>
            <span className={styles.metaValue}>{workDays} рабочих дней</span>
          </div>
        </div>

        {(stage.description.trim() || stage.result.trim()) && (
          <div className={styles.collapsibles}>
            <CollapsibleSection
              title="Описание этапа"
              content={stage.description}
              panelClassName={styles.panelDescription}
            />
            <CollapsibleSection
              title="Результат этапа"
              content={stage.result}
              panelClassName={styles.panelResult}
            />
          </div>
        )}
      </div>
    </article>
  );
}
