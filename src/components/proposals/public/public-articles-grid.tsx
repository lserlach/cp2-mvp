"use client";

import { format, parseISO } from "date-fns";
import { ArrowUpRight } from "@phosphor-icons/react";
import styles from "./public-articles-grid.module.css";

export interface PublicArticleItem {
  title: string;
  url: string;
  description?: string;
  date?: string;
  imageUrl?: string;
}

interface PublicArticlesGridProps {
  articles: PublicArticleItem[];
}

function formatArticleDate(date?: string): string | null {
  if (!date?.trim()) return null;

  try {
    return format(parseISO(date), "dd.MM.yyyy");
  } catch {
    return date;
  }
}

function ArticleCard({ article }: { article: PublicArticleItem }) {
  const formattedDate = formatArticleDate(article.date);
  const cardInner = (
    <>
      <div className={styles.imageWrap}>
        {article.imageUrl ? (
          <img src={article.imageUrl} alt="" className={styles.image} loading="lazy" />
        ) : (
          <div className={styles.imagePlaceholder} aria-hidden />
        )}
      </div>

      <div className={styles.body}>
        <h4 className={styles.title}>{article.title}</h4>

        <div className={styles.footer}>
          {formattedDate ? <span className={styles.date}>{formattedDate}</span> : <span />}
          {article.url ? (
            <span className={styles.link}>
              Читать статью
              <ArrowUpRight className={styles.linkIcon} size={18} weight="bold" aria-hidden />
            </span>
          ) : null}
        </div>
      </div>
    </>
  );

  if (article.url) {
    return (
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.card}
        aria-label={`Читать статью: ${article.title}`}
      >
        {cardInner}
      </a>
    );
  }

  return <article className={styles.card}>{cardInner}</article>;
}

export function PublicArticlesGrid({ articles }: PublicArticlesGridProps) {
  return (
    <div className={styles.grid}>
      {articles.map((article, index) => (
        <ArticleCard key={article.url || `${article.title}-${index}`} article={article} />
      ))}
    </div>
  );
}
