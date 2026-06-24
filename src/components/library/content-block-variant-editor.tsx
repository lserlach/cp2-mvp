"use client";

import type { BlockType } from "@/types";
import { IncludedCardsEditor } from "@/components/proposals/wizard/included-cards-editor";
import { AwardsCardsEditor } from "@/components/proposals/wizard/awards-cards-editor";
import { resolveIncludedContent } from "@/lib/proposals/included-content";
import { resolveAwardsContent } from "@/lib/proposals/awards-content";
import { resolveWhyUsContent } from "@/lib/proposals/why-us-content";
import { resolveSpecialOfferContent } from "@/lib/proposals/special-offer-content";
import { resolveContactsContent } from "@/lib/proposals/contacts-content";
import { ContactsCardsEditor } from "@/components/proposals/wizard/contacts-cards-editor";
import { buildTextVariantContent, resolveTextVariantBlocks } from "@/lib/library/content-text-variant";
import { CONTENT_CARD_FIELD_HINTS, VARIANT_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { TextCpBlockEditor } from "@/components/proposals/wizard/text-cp-block-editor";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus, Trash } from "@phosphor-icons/react";

interface ContentBlockVariantEditorProps {
  type: BlockType;
  defaultContent: Record<string, unknown>;
  onChange: (defaultContent: Record<string, unknown>) => void;
  fieldClassName?: string;
}

function splitLines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function ContentBlockVariantEditor({
  type,
  defaultContent,
  onChange,
  fieldClassName = "space-y-2",
}: ContentBlockVariantEditorProps) {
  switch (type) {
    case "why-us":
      return (
        <FormField label="Карточки" hint={VARIANT_FIELD_HINTS.whyUsCards} className={fieldClassName}>
          <IncludedCardsEditor
            cards={resolveWhyUsContent(defaultContent).cards}
            onChange={(cards) => onChange({ cards })}
          />
        </FormField>
      );

    case "included":
      return (
        <FormField label="Карточки" hint={VARIANT_FIELD_HINTS.includedCards} className={fieldClassName}>
          <IncludedCardsEditor
            cards={resolveIncludedContent(defaultContent).cards}
            onChange={(cards) => onChange({ cards })}
          />
        </FormField>
      );

    case "special-offer":
      return (
        <>
          <FormField
            label="Срок для подписания (дней)"
            hint={VARIANT_FIELD_HINTS.specialOfferDeadlineDays}
            className={fieldClassName}
          >
            <Input
              type="number"
              min={1}
              value={resolveSpecialOfferContent(defaultContent).offerDeadlineDays}
              onChange={(e) =>
                onChange({
                  ...defaultContent,
                  offerDeadlineDays: Math.max(1, Number(e.target.value) || 14),
                })
              }
            />
          </FormField>
          <FormField
            label="Текст условия"
            hint={VARIANT_FIELD_HINTS.specialOfferIntro}
            className={fieldClassName}
          >
            <Textarea
              rows={2}
              value={resolveSpecialOfferContent(defaultContent).introText}
              onChange={(e) => onChange({ ...defaultContent, introText: e.target.value })}
              placeholder="При подписании коммерческого предложения в течение 14 дней вы получаете:"
            />
          </FormField>
        </>
      );

    case "awards":
      return (
        <FormField label="Награды" hint={VARIANT_FIELD_HINTS.awardsCards} className={fieldClassName}>
          <AwardsCardsEditor
            cards={resolveAwardsContent(defaultContent).cards}
            onChange={(cards) => onChange({ cards })}
          />
        </FormField>
      );

    case "benefits": {
      const items = Array.isArray(defaultContent.items)
        ? (defaultContent.items as string[]).join("\n")
        : "";
      return (
        <FormField label="Пункты (по одному на строку)" hint={VARIANT_FIELD_HINTS.benefitsItems} className={fieldClassName}>
          <Textarea
            rows={5}
            value={items}
            onChange={(e) => onChange({ items: splitLines(e.target.value) })}
          />
        </FormField>
      );
    }

    case "guarantees":
      return (
        <>
          <FormField label="Срок гарантии" hint={VARIANT_FIELD_HINTS.guaranteePeriod} className={fieldClassName}>
            <Input
              value={(defaultContent.period as string) ?? ""}
              onChange={(e) => onChange({ ...defaultContent, period: e.target.value })}
              placeholder="3 месяца"
            />
          </FormField>
          <FormField label="Текст гарантии" hint={VARIANT_FIELD_HINTS.guaranteeText} className={fieldClassName}>
            <Textarea
              value={(defaultContent.text as string) ?? ""}
              onChange={(e) => onChange({ ...defaultContent, text: e.target.value })}
            />
          </FormField>
        </>
      );

    case "contacts":
      return (
        <FormField label="Контакты" hint={VARIANT_FIELD_HINTS.contacts} className={fieldClassName}>
          <ContactsCardsEditor
            cards={resolveContactsContent(defaultContent).contacts}
            onChange={(contacts) => onChange({ contacts })}
          />
        </FormField>
      );

    case "articles": {
      const articles =
        (defaultContent.articles as Array<{
          title: string;
          url: string;
          description?: string;
        }>) ?? [];

      const updateArticle = (index: number, patch: Partial<(typeof articles)[number]>) => {
        onChange({
          articles: articles.map((article, i) => (i === index ? { ...article, ...patch } : article)),
        });
      };

      const removeArticle = (index: number) => {
        onChange({ articles: articles.filter((_, i) => i !== index) });
      };

      return (
        <FormField label="Статьи" hint={VARIANT_FIELD_HINTS.articles} className={fieldClassName}>
          <div className="space-y-3">
            {articles.map((article, index) => (
              <div
                key={index}
                className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Статья {index + 1}</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeArticle(index)}
                    disabled={articles.length <= 1}
                  >
                    <Trash className="size-4" />
                  </Button>
                </div>
                <FormField label="Заголовок" hint={VARIANT_FIELD_HINTS.articleTitle}>
                  <Input
                    placeholder="Заголовок"
                    value={article.title}
                    onChange={(e) => updateArticle(index, { title: e.target.value })}
                  />
                </FormField>
                <FormField label="URL" hint={CONTENT_CARD_FIELD_HINTS.articleUrl}>
                  <Input
                    placeholder="https://..."
                    value={article.url}
                    onChange={(e) => updateArticle(index, { url: e.target.value })}
                  />
                </FormField>
                <FormField label="Описание" hint={VARIANT_FIELD_HINTS.articleDescription}>
                  <Textarea
                    placeholder="Описание"
                    value={article.description ?? ""}
                    onChange={(e) => updateArticle(index, { description: e.target.value })}
                  />
                </FormField>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                onChange({
                  articles: [...articles, { title: "", url: "", description: "" }],
                })
              }
            >
              <Plus className="mr-1.5 size-4" />
              Добавить статью
            </Button>
          </div>
        </FormField>
      );
    }

    case "text":
      return (
        <FormField label="Текстовые блоки" hint={VARIANT_FIELD_HINTS.textBlocks} className={fieldClassName}>
          <TextCpBlockEditor
            blocks={resolveTextVariantBlocks(defaultContent)}
            onChange={(blocks) => onChange(buildTextVariantContent(blocks))}
            showHeaderActions={false}
          />
        </FormField>
      );

    default:
      return null;
  }
}
