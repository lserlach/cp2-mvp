"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { ContentCard } from "@/types";
import { CONTENT_CARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ArticleContentCardFieldsProps {
  card: Omit<ContentCard, "id">;
  onChange: (card: Omit<ContentCard, "id">) => void;
  fieldClassName?: string;
}

function syncCardName(card: Omit<ContentCard, "id">, payload: Record<string, unknown>): Omit<ContentCard, "id"> {
  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  return {
    ...card,
    payload,
    name: title || card.name,
  };
}

export function ArticleContentCardFields({ card, onChange, fieldClassName = "space-y-2" }: ArticleContentCardFieldsProps) {
  const [isFetching, setIsFetching] = useState(false);
  const article = {
    title: (card.payload.title as string) ?? "",
    url: (card.payload.url as string) ?? "",
    description: (card.payload.description as string) ?? "",
    imageUrl: (card.payload.imageUrl as string) ?? "",
  };

  const updateArticle = (patch: Partial<typeof article>) => {
    const next = { ...article, ...patch };
    onChange(
      syncCardName(card, {
        title: next.title,
        url: next.url,
        description: next.description,
        ...(next.imageUrl ? { imageUrl: next.imageUrl } : {}),
      })
    );
  };

  const fetchMetadata = async (rawUrl: string) => {
    const url = rawUrl.trim();
    if (!url) return;

    setIsFetching(true);
    try {
      const response = await fetch(`/api/article-metadata?url=${encodeURIComponent(url)}`);
      if (!response.ok) {
        throw new Error("Failed to fetch metadata");
      }

      const data = (await response.json()) as {
        title?: string;
        description?: string;
        imageUrl?: string;
      };

      updateArticle({
        title: data.title ?? "",
        description: data.description ?? "",
        imageUrl: data.imageUrl ?? "",
      });
    } catch {
      toast.error("Не удалось загрузить данные статьи по ссылке");
    } finally {
      setIsFetching(false);
    }
  };

  const hasPreview = Boolean(article.title || article.description || article.imageUrl);

  return (
    <div className={fieldClassName}>
      <FormField label="Содержимое статьи" hint={CONTENT_CARD_FIELD_HINTS.articleContent}>
        <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3">
        <FormField label="Ссылка на статью" hint={CONTENT_CARD_FIELD_HINTS.articleUrl}>
          <Input
            placeholder="https://makedifference.ru/blog/..."
            value={article.url}
            onChange={(event) => updateArticle({ url: event.target.value })}
            onBlur={(event) => void fetchMetadata(event.target.value)}
          />
          {isFetching ? (
            <p className="text-xs text-[var(--text-secondary)]">Загружаем заголовок, описание и обложку...</p>
          ) : null}
        </FormField>

        {hasPreview ? (
          <div className="rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-[var(--base-blue)]/50 p-3">
            <p className="text-xs font-medium text-[var(--text-secondary)]">Предпросмотр</p>
            <div className="mt-3 flex gap-3">
              <div
                className={cn(
                  "flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-white",
                  !article.imageUrl && "bg-[var(--base-blue)]"
                )}
              >
                {article.imageUrl ? (
                  <img src={article.imageUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="px-2 text-center text-[10px] text-[var(--text-secondary)]">Без обложки</span>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {article.title || "Заголовок появится после загрузки"}
                </p>
                {article.description ? (
                  <p className="line-clamp-3 text-xs text-[var(--text-secondary)]">{article.description}</p>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
        </div>
      </FormField>
    </div>
  );
}
