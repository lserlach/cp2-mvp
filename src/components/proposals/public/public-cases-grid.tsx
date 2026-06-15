"use client";

import { useMemo } from "react";
import { Lightning } from "@phosphor-icons/react";
import type { CaseStudy } from "@/types";
import styles from "./public-cases-grid.module.css";

interface PublicCasesGridProps {
  cases: CaseStudy[];
}

function isFirstPlaceCase(caseItem: CaseStudy): boolean {
  const rank = caseItem.awardRank?.trim().toLowerCase();
  if (!rank) return false;

  return rank.includes("1 место") || rank.includes("1-е место") || rank.startsWith("1 place");
}

function sortCasesWithFirstPlaceFirst(cases: CaseStudy[]): CaseStudy[] {
  return [...cases].sort((a, b) => {
    const aFirst = isFirstPlaceCase(a) ? 0 : 1;
    const bFirst = isFirstPlaceCase(b) ? 0 : 1;
    return aFirst - bFirst;
  });
}

function CaseCardContent({ caseItem }: { caseItem: CaseStudy }) {
  const hasAward = Boolean(caseItem.awardRank?.trim());

  return (
    <>
      <div className={styles.visual}>
        <div className={styles.imageStage}>
          {caseItem.image ? (
            <img src={caseItem.image} alt="" className={styles.image} loading="lazy" />
          ) : (
            <div className={styles.imagePlaceholder} aria-hidden />
          )}
        </div>

        {hasAward ? (
          <div className={styles.awardBadge}>
            <span className={styles.awardRank}>
              <Lightning className={styles.awardIcon} size={18} weight="fill" aria-hidden />
              {caseItem.awardRank}
            </span>
            {caseItem.awardSubtitle ? (
              <p className={styles.awardSubtitle}>{caseItem.awardSubtitle}</p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className={styles.body}>
        <h4 className={styles.title}>{caseItem.title}</h4>
        {caseItem.description ? <p className={styles.description}>{caseItem.description}</p> : null}
      </div>
    </>
  );
}

function CaseCard({ caseItem }: { caseItem: CaseStudy }) {
  if (caseItem.url) {
    return (
      <a
        href={caseItem.url}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.card}
        aria-label={`Открыть кейс: ${caseItem.title}`}
      >
        <CaseCardContent caseItem={caseItem} />
      </a>
    );
  }

  return (
    <article className={styles.card}>
      <CaseCardContent caseItem={caseItem} />
    </article>
  );
}

export function PublicCasesGrid({ cases }: PublicCasesGridProps) {
  const sortedCases = useMemo(() => sortCasesWithFirstPlaceFirst(cases), [cases]);

  return (
    <div className={styles.grid}>
      {sortedCases.map((caseItem) => (
        <CaseCard key={caseItem.id} caseItem={caseItem} />
      ))}
    </div>
  );
}
