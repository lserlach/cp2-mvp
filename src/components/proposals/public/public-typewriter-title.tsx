"use client";

import { useEffect, useState } from "react";
import styles from "./public-typewriter-title.module.css";

interface PublicTypewriterTitleProps {
  text: string;
  className?: string;
}

const TYPEWRITER_CHAR_DELAY_MS = 34;

function usePrefersReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);

    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);

    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  return prefersReducedMotion;
}

export function PublicTypewriterTitle({ text, className }: PublicTypewriterTitleProps) {
  const [displayedLength, setDisplayedLength] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayedLength(text.length);
      setIsComplete(true);
      return;
    }

    setDisplayedLength(0);
    setIsComplete(false);

    let index = 0;
    const intervalId = window.setInterval(() => {
      index += 1;
      setDisplayedLength(index);

      if (index >= text.length) {
        window.clearInterval(intervalId);
        setIsComplete(true);
      }
    }, TYPEWRITER_CHAR_DELAY_MS);

    return () => window.clearInterval(intervalId);
  }, [text, prefersReducedMotion]);

  const displayedText = text.slice(0, displayedLength);

  return (
    <h1 className={className}>
      <span className={styles.wrap}>
        <span className={styles.sizer} aria-hidden>
          {text}
        </span>
        <span className={styles.visible}>
          {displayedText}
          {!isComplete ? <span className={styles.cursor} aria-hidden /> : null}
        </span>
      </span>
    </h1>
  );
}
