"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { AwardCard } from "@/types";
import { AWARD_ICON_SRC } from "@/lib/proposals/award-icons";
import styles from "./public-awards-grid.module.css";

interface PublicAwardsGridProps {
  cards: AwardCard[];
  title?: string;
  subtitle?: string;
}

interface PodiumStep {
  card: AwardCard;
  rank: number;
  height: number;
}

const PODIUM_LAYOUTS: Record<number, Array<{ cardIndex: number; rank: number; height: number }>> = {
  1: [{ cardIndex: 0, rank: 1, height: 148 }],
  2: [
    { cardIndex: 1, rank: 2, height: 118 },
    { cardIndex: 0, rank: 1, height: 148 },
  ],
  3: [
    { cardIndex: 1, rank: 2, height: 118 },
    { cardIndex: 0, rank: 1, height: 148 },
    { cardIndex: 2, rank: 3, height: 98 },
  ],
  4: [
    { cardIndex: 1, rank: 2, height: 118 },
    { cardIndex: 0, rank: 1, height: 148 },
    { cardIndex: 2, rank: 3, height: 98 },
    { cardIndex: 3, rank: 4, height: 78 },
  ],
};

function formatAwardDescription(description: string): string {
  return description.replace(/Золотое\s+(?=копь[ёе])/gi, "Золотое\u00A0");
}

function buildPodiumSteps(cards: AwardCard[]): PodiumStep[] {
  const layoutKey = Math.min(Math.max(cards.length, 1), 4);
  const layout = PODIUM_LAYOUTS[layoutKey] ?? PODIUM_LAYOUTS[4];

  return layout
    .map(({ cardIndex, rank, height }) => ({
      card: cards[cardIndex],
      rank,
      height,
    }))
    .filter((step): step is PodiumStep => Boolean(step.card));
}

function PodiumStepView({ step, index, visible }: { step: PodiumStep; index: number; visible: boolean }) {
  const { card, rank, height } = step;

  return (
    <div
      className={`${styles.step} ${visible ? styles.stepVisible : ""}`}
      style={{ "--step-delay": `${index * 90}ms` } as CSSProperties}
    >
      <div className={styles.stepContent}>
        <div className={styles.iconWrap}>
          <img
            src={AWARD_ICON_SRC[card.icon]}
            alt=""
            className={`${styles.icon} ${card.icon === "rank" ? styles.iconRank : styles.iconLightning}`}
            aria-hidden
          />
        </div>

        <h4 className={styles.title}>{card.title}</h4>
        {card.year ? <span className={styles.year}>{card.year}</span> : null}
        {card.description ? (
          <p className={styles.description}>{formatAwardDescription(card.description)}</p>
        ) : null}
      </div>

      <div className={styles.stepBase} style={{ height }} aria-hidden>
        <span className={styles.stepRank}>{rank}</span>
      </div>
    </div>
  );
}

export function PublicAwardsGrid({ cards, title, subtitle }: PublicAwardsGridProps) {
  const steps = buildPodiumSteps(cards);
  const podiumRef = useRef<HTMLDivElement>(null);
  const [podiumVisible, setPodiumVisible] = useState(false);

  useEffect(() => {
    const node = podiumRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setPodiumVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25, rootMargin: "0px 0px -8% 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.root}>
      {title || subtitle ? (
        <div className={styles.header}>
          {title ? <h3 className={styles.sectionTitle}>{title}</h3> : null}
          {subtitle ? <p className={styles.sectionSubtitle}>{subtitle}</p> : null}
        </div>
      ) : null}

      <div
        ref={podiumRef}
        className={`${styles.podium} ${podiumVisible ? styles.podiumVisible : ""}`}
        style={{ "--step-count": steps.length } as CSSProperties}
      >
        <div className={styles.podiumSteps}>
          {steps.map((step, index) => (
            <PodiumStepView key={step.card.id} step={step} index={index} visible={podiumVisible} />
          ))}
        </div>
        <div className={styles.podiumPlatform} aria-hidden />
      </div>
    </div>
  );
}
