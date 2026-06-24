"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { Employee } from "@/types";
import { resolveTeamPhoto } from "@/lib/proposals/team-photos";
import styles from "./public-team-grid.module.css";

interface PublicTeamGridProps {
  members: Employee[];
  title?: string;
}

const TEAM_SIZE_LABEL = "30+";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getExperienceYearsLabel(years: number): string {
  const mod10 = years % 10;
  const mod100 = years % 100;
  const value = `${years}+`;

  if (mod10 === 1 && mod100 !== 11) return `${value} год опыта`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${value} года опыта`;
  return `${value} лет опыта`;
}

function TeamIntroCard() {
  return (
    <article className={`${styles.slide} ${styles.introCard}`}>
      <p className={styles.introEyebrow}>MakeDifference</p>
      <p className={styles.introStat}>{TEAM_SIZE_LABEL}</p>
      <p className={styles.introTitle}>сотрудников в компании</p>
      <p className={styles.introText}>
        С вашим проектом будут работать эти специалисты — остальная команда подключается по задачам
        этапа.
      </p>
    </article>
  );
}

function TeamMemberCard({ member }: { member: Employee }) {
  const photo = resolveTeamPhoto(member.id, member.photo);

  return (
    <article className={`${styles.slide} ${styles.memberCard}`}>
      {member.experienceYears != null && member.experienceYears > 0 ? (
        <span className={styles.experienceTag}>{getExperienceYearsLabel(member.experienceYears)}</span>
      ) : null}

      {photo ? (
        <img src={photo} alt={member.name} className={styles.photo} loading="lazy" />
      ) : (
        <div className={styles.photoPlaceholder} aria-hidden>
          {getInitials(member.name)}
        </div>
      )}

      <div className={styles.overlay}>
        <h4 className={styles.memberName}>{member.name}</h4>
        <p className={styles.memberRole}>{member.role}</p>
      </div>
    </article>
  );
}

export function PublicTeamGrid({ members, title }: PublicTeamGridProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [translateX, setTranslateX] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);

  const updateMetrics = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!viewport || !track) return;

    const nextMaxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);
    setMaxScroll(nextMaxScroll);
    setTranslateX((prev) => clamp(prev, -nextMaxScroll, 0));
  }, []);

  useEffect(() => {
    updateMetrics();

    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const resizeObserver = new ResizeObserver(updateMetrics);
    resizeObserver.observe(viewport);
    resizeObserver.observe(track);

    window.addEventListener("resize", updateMetrics);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateMetrics);
    };
  }, [members.length, updateMetrics]);

  const getStep = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;

    const firstSlide = track.firstElementChild as HTMLElement | null;
    if (!firstSlide) return 0;

    const slideWidth = firstSlide.offsetWidth;
    const gap = Number.parseFloat(getComputedStyle(track).gap) || 20;
    return slideWidth + gap;
  }, []);

  const shift = useCallback(
    (direction: -1 | 1) => {
      const step = getStep();
      if (step <= 0) return;

      setTranslateX((prev) => clamp(prev - direction * step, -maxScroll, 0));
    },
    [getStep, maxScroll]
  );

  const canShiftPrev = translateX < 0;
  const canShiftNext = translateX > -maxScroll;
  const showNav = maxScroll > 0;

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        {title ? <h3 className={styles.title}>{title}</h3> : null}

        {showNav ? (
          <div className={styles.nav} role="group" aria-label="Навигация по команде">
            <button
              type="button"
              className={styles.navButton}
              aria-label="Предыдущие карточки"
              disabled={!canShiftPrev}
              onClick={() => shift(-1)}
            >
              <CaretLeft size={16} weight="bold" />
            </button>
            <button
              type="button"
              className={styles.navButton}
              aria-label="Следующие карточки"
              disabled={!canShiftNext}
              onClick={() => shift(1)}
            >
              <CaretRight size={16} weight="bold" />
            </button>
          </div>
        ) : null}
      </div>

      <div className={styles.carousel}>
        <div ref={viewportRef} className={styles.viewport}>
          <div
            ref={trackRef}
            className={styles.track}
            style={{ transform: `translate3d(${translateX}px, 0, 0)` }}
          >
            <TeamIntroCard />
            {members.map((member) => (
              <TeamMemberCard key={member.id} member={member} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
