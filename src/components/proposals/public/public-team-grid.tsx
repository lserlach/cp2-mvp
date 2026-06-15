"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Employee } from "@/types";
import { resolveTeamPhoto } from "@/lib/proposals/team-photos";
import styles from "./public-team-grid.module.css";

interface PublicTeamGridProps {
  members: Employee[];
  title?: string;
}

const TEAM_SIZE_LABEL = "30+";
const MARQUEE_SPEED_PX_PER_SEC = 42;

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

function TeamSlides({
  members,
  ariaHidden = false,
  keyPrefix,
}: {
  members: Employee[];
  ariaHidden?: boolean;
  keyPrefix: string;
}) {
  return (
    <div className={styles.marqueeGroup} aria-hidden={ariaHidden || undefined}>
      <TeamIntroCard key={`${keyPrefix}-intro`} />
      {members.map((member) => (
        <TeamMemberCard key={`${keyPrefix}-${member.id}`} member={member} />
      ))}
    </div>
  );
}

export function PublicTeamGrid({ members, title }: PublicTeamGridProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [durationSec, setDurationSec] = useState(48);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateDuration = () => {
      const loopWidth = track.scrollWidth / 2;
      setDurationSec(Math.max(24, loopWidth / MARQUEE_SPEED_PX_PER_SEC));
    };

    updateDuration();

    const observer = new ResizeObserver(updateDuration);
    observer.observe(track);
    return () => observer.disconnect();
  }, [members.length]);

  return (
    <div className={styles.root}>
      {title ? (
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
        </div>
      ) : null}

      <div className={styles.viewport}>
        <div
          ref={trackRef}
          className={styles.marqueeTrack}
          style={{ "--marquee-duration": `${durationSec}s` } as CSSProperties}
        >
          <TeamSlides members={members} keyPrefix="team-a" />
          <TeamSlides members={members} ariaHidden keyPrefix="team-b" />
        </div>
      </div>
    </div>
  );
}
