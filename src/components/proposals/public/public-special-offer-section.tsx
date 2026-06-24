"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { CaretDown, Gift, X } from "@phosphor-icons/react";
import type { IncludedCard } from "@/types";
import { formatPluralCount } from "@/lib/format";
import {
  getSpecialOfferCountdown,
  resolveSpecialOfferEndsAt,
  resolveSpecialOfferIntro,
  type SpecialOfferCountdown,
} from "@/lib/proposals/special-offer-content";
import styles from "./public-special-offer-section.module.css";

const WIDGET_SCROLL_REVEAL_OFFSET = 120;

interface PublicSpecialOfferSectionProps {
  offerDeadlineDays: number;
  introText: string;
  gift: IncludedCard;
  offerStartsAt?: string;
}

function padCountdownValue(value: number): string {
  return String(value).padStart(2, "0");
}

function OfferCountdown({
  countdown,
  variant = "panel",
}: {
  countdown: SpecialOfferCountdown;
  variant?: "panel" | "compact";
}) {
  if (variant === "compact") {
    return (
      <div className={styles.timerCompact} aria-live="polite">
        <span className={styles.timerCompactValue}>
          {countdown.expired
            ? "Истекло"
            : formatPluralCount(countdown.days, "день", "дня", "дней")}
        </span>
      </div>
    );
  }

  const segments = countdown.expired
    ? null
    : [
        { value: countdown.days, label: "дней" },
        { value: padCountdownValue(countdown.hours), label: "час" },
        { value: padCountdownValue(countdown.minutes), label: "мин" },
        { value: padCountdownValue(countdown.seconds), label: "сек" },
      ];

  return (
    <section className={styles.timerSection} aria-live="polite">
      <p className={styles.timerSectionLabel}>
        {countdown.expired ? "Срок предложения истёк" : "Осталось до конца предложения"}
      </p>

      <div className={styles.timerGrid} role="timer">
        {segments ? (
          segments.map((segment) => (
            <div key={segment.label} className={styles.timerCell}>
              <span className={styles.timerCellValue}>{segment.value}</span>
              <span className={styles.timerCellLabel}>{segment.label}</span>
            </div>
          ))
        ) : (
          <div className={styles.timerExpired}>00:00:00</div>
        )}
      </div>
    </section>
  );
}

export function PublicSpecialOfferSection({
  offerDeadlineDays,
  introText,
  gift,
  offerStartsAt,
}: PublicSpecialOfferSectionProps) {
  const [expanded, setExpanded] = useState(true);
  const [mounted, setMounted] = useState(false);
  const headline = resolveSpecialOfferIntro(offerDeadlineDays, introText);
  const introLine = headline.replace(/[:\s]+$/, "");

  const endsAt = useMemo(
    () => resolveSpecialOfferEndsAt(offerStartsAt, offerDeadlineDays),
    [offerStartsAt, offerDeadlineDays]
  );

  const [countdown, setCountdown] = useState(() => getSpecialOfferCountdown(endsAt));
  const [widgetVisible, setWidgetVisible] = useState(false);
  const [widgetEntered, setWidgetEntered] = useState(false);
  const [showCloseButton, setShowCloseButton] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (widgetVisible) return;

    const revealWidget = () => {
      if (window.scrollY >= WIDGET_SCROLL_REVEAL_OFFSET) {
        setWidgetVisible(true);
      }
    };

    revealWidget();
    window.addEventListener("scroll", revealWidget, { passive: true });

    return () => window.removeEventListener("scroll", revealWidget);
  }, [widgetVisible]);

  useEffect(() => {
    if (!widgetVisible) {
      setWidgetEntered(false);
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      setWidgetEntered(true);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [widgetVisible]);

  useEffect(() => {
    if (!expanded || !widgetEntered) {
      setShowCloseButton(false);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setShowCloseButton(true);
    }, 5000);

    return () => window.clearTimeout(timeoutId);
  }, [expanded, widgetEntered]);

  useEffect(() => {
    setCountdown(getSpecialOfferCountdown(endsAt));

    const intervalId = window.setInterval(() => {
      setCountdown(getSpecialOfferCountdown(endsAt));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [endsAt]);

  if (!mounted || !widgetVisible) {
    return null;
  }

  const widget = (
    <aside
      className={`public-proposal-widget-root ${styles.widget} ${widgetEntered ? styles.widgetVisible : ""} ${expanded ? styles.widgetExpanded : ""}`}
      aria-label="Специальное предложение"
    >
      {!expanded ? (
        <div className={styles.widgetCollapsed}>
          <button
            type="button"
            className={styles.widgetCollapsedTop}
            onClick={() => setExpanded(true)}
            aria-expanded={false}
          >
            <span className={styles.widgetCollapsedIcon} aria-hidden>
              <Gift size={22} weight="duotone" />
            </span>

            <span className={styles.widgetCollapsedBody}>
              <span className={styles.widgetCollapsedEyebrow}>Специальное предложение</span>
              <span className={styles.widgetCollapsedTitle}>{gift.title}</span>
            </span>

            <OfferCountdown countdown={countdown} variant="compact" />

            <CaretDown size={16} weight="bold" className={styles.widgetCollapsedChevron} aria-hidden />
          </button>
        </div>
      ) : (
        <div className={styles.widgetPanel}>
          <button
            type="button"
            className={`${styles.widgetClose} ${showCloseButton ? styles.widgetCloseVisible : ""}`}
            onClick={() => setExpanded(false)}
            aria-label="Свернуть виджет"
            aria-hidden={!showCloseButton}
            tabIndex={showCloseButton ? 0 : -1}
          >
            <X size={18} weight="bold" />
          </button>

          <section className={styles.giftHero}>
            <div className={styles.giftHeroMain}>
              <span className={styles.giftHeroIcon} aria-hidden>
                <Gift size={24} weight="duotone" />
              </span>
              <div className={styles.giftHeroBody}>
                <p className={styles.giftHeroLabel}>Ваш подарок</p>
                <h3 className={styles.giftHeroTitle}>{gift.title}</h3>
                <p className={styles.giftHeroCondition}>{introLine}</p>
              </div>
            </div>
          </section>

          <OfferCountdown countdown={countdown} />

          {gift.description ? (
            <p className={styles.giftDescription}>{gift.description}</p>
          ) : null}
        </div>
      )}
    </aside>
  );

  return createPortal(widget, document.body);
}
