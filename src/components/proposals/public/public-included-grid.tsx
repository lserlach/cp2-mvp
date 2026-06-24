"use client";

import type { IncludedCard } from "@/types";
import { resolveIncludedCardIconSrc } from "@/lib/proposals/included-icons";
import styles from "./public-included-grid.module.css";

interface PublicIncludedGridProps {
  cards: IncludedCard[];
}

function IncludedCardView({ card }: { card: IncludedCard }) {
  const iconSrc = resolveIncludedCardIconSrc(card.icon, card.mediaSrc);

  return (
    <article className={styles.item}>
      <img src={iconSrc} alt="" className={styles.customIcon} aria-hidden />
      <h4 className={styles.title}>{card.title}</h4>
      {card.description ? <p className={styles.description}>{card.description}</p> : null}
    </article>
  );
}

export function PublicIncludedGrid({ cards }: PublicIncludedGridProps) {
  return (
    <div className={styles.grid}>
      {cards.map((card) => (
        <IncludedCardView key={card.id} card={card} />
      ))}
    </div>
  );
}
