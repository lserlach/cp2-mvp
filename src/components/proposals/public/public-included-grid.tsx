"use client";

import { ChartPie, Code, FileText, ShieldCheck, type Icon } from "@phosphor-icons/react";
import type { IncludedCard, IncludedCardIcon } from "@/types";
import styles from "./public-included-grid.module.css";

const ICON_MAP: Record<IncludedCardIcon, Icon> = {
  code: Code,
  chart: ChartPie,
  document: FileText,
  shield: ShieldCheck,
};

interface PublicIncludedGridProps {
  cards: IncludedCard[];
}

function IncludedCardView({ card }: { card: IncludedCard }) {
  const IconComponent = ICON_MAP[card.icon] ?? Code;

  return (
    <article className={styles.item}>
      <IconComponent className={styles.icon} size={32} weight="regular" aria-hidden />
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
