"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./public-scroll-reveal.module.css";

interface PublicScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function PublicScrollReveal({ children, className, delay = 0 }: PublicScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${styles.root} ${visible ? styles.visible : ""} ${className ?? ""}`}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

export function withPublicReveal(content: ReactNode, delay = 0, className?: string) {
  return (
    <PublicScrollReveal delay={delay} className={className}>
      {content}
    </PublicScrollReveal>
  );
}
