"use client";

import type { IncludedCard } from "@/types";
import { resolveIncludedCardIconSrc } from "@/lib/proposals/included-icons";
import styles from "./public-why-us-grid.module.css";

interface PublicWhyUsGridProps {
  cards: IncludedCard[];
  title?: string;
}

function WhyUsCardView({ card, index }: { card: IncludedCard; index: number }) {
  const iconSrc = resolveIncludedCardIconSrc(card.icon, card.mediaSrc);

  return (
    <article className={styles.plate}>
      <div className={styles.plateTop}>
        <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
        <span className={styles.iconWrap}>
          <img src={iconSrc} alt="" className={styles.icon} aria-hidden />
        </span>
      </div>

      <div className={styles.content}>
        <h4 className={styles.cardTitle}>{card.title}</h4>
        {card.description ? <p className={styles.description}>{card.description}</p> : null}
      </div>
    </article>
  );
}

export function PublicWhyUsGrid({ cards, title = "Почему MakeDifference" }: PublicWhyUsGridProps) {
  return (
    <div className={styles.section}>
      <h3 className={styles.title}>{title}</h3>
      <div className={styles.grid}>
        {cards.map((card, index) => (
          <WhyUsCardView key={card.id} card={card} index={index} />
        ))}
      </div>
    </div>
  );
}
