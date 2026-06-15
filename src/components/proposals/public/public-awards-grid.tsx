"use client";

import type { AwardCard } from "@/types";
import { AWARD_ICON_SRC } from "@/lib/proposals/award-icons";
import styles from "./public-awards-grid.module.css";

interface PublicAwardsGridProps {
  cards: AwardCard[];
}

function formatAwardDescription(description: string): string {
  return description.replace(/Золотое\s+(?=копь[ёе])/gi, "Золотое\u00A0");
}

function AwardCardView({ card }: { card: AwardCard }) {
  const iconSrc = AWARD_ICON_SRC[card.icon] ?? AWARD_ICON_SRC.lightning;

  return (
    <article className={styles.card}>
      <img
        src={iconSrc}
        alt=""
        className={card.icon === "rank" ? `${styles.icon} ${styles.iconRank}` : styles.icon}
        aria-hidden
      />
      <h4 className={styles.title}>{card.title}</h4>
      {card.description ? (
        <p className={styles.description}>{formatAwardDescription(card.description)}</p>
      ) : null}
    </article>
  );
}

export function PublicAwardsGrid({ cards }: PublicAwardsGridProps) {
  return (
    <div className={styles.grid}>
      {cards.map((card) => (
        <AwardCardView key={card.id} card={card} />
      ))}
    </div>
  );
}
