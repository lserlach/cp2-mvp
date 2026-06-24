"use client";

import type { AwardCardIcon, ContactCardIcon, IncludedCardIcon } from "@/types";
import { AWARD_CARD_ICON_OPTIONS } from "@/lib/proposals/awards-content";
import { CONTACT_CARD_ICON_OPTIONS } from "@/lib/proposals/contacts-content";
import { CONTENT_CARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { IncludedCardIconField } from "@/components/library/included-card-icon-field";
import { ArticleContentCardFields } from "@/components/library/article-content-card-fields";
import type { BlockType, ContentCard } from "@/types";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ContentCardFormProps {
  type: BlockType;
  card: Omit<ContentCard, "id">;
  onChange: (card: Omit<ContentCard, "id">) => void;
  fieldClassName?: string;
}

function syncCardName(card: Omit<ContentCard, "id">, payload: Record<string, unknown>): Omit<ContentCard, "id"> {
  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const channel = typeof payload.channel === "string" ? payload.channel.trim() : "";
  return {
    ...card,
    payload,
    name: channel || title || card.name,
  };
}

export function ContentCardForm({
  type,
  card,
  onChange,
  fieldClassName = "space-y-2",
}: ContentCardFormProps) {
  switch (type) {
    case "why-us": {
      const icon = (card.payload.icon as IncludedCardIcon) ?? "chart";
      const mediaId = typeof card.payload.mediaId === "string" ? card.payload.mediaId : undefined;
      const mediaSrc = typeof card.payload.mediaSrc === "string" ? card.payload.mediaSrc : undefined;
      const title = (card.payload.title as string) ?? "";
      const description = (card.payload.description as string) ?? "";

      const updatePayload = (
        patch: Partial<{
          icon: IncludedCardIcon;
          title: string;
          description: string;
          mediaId?: string;
          mediaSrc?: string;
        }>
      ) => {
        const next = {
          icon,
          title,
          description,
          ...(mediaId ? { mediaId } : {}),
          ...(mediaSrc ? { mediaSrc } : {}),
          ...patch,
        };

        if (!next.mediaId && !next.mediaSrc) {
          delete next.mediaId;
          delete next.mediaSrc;
        }

        onChange(syncCardName(card, next));
      };

      return (
        <FormField label="Содержимое карточки" hint={CONTENT_CARD_FIELD_HINTS.cardContent}>
          <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3">
            <FormField label="Иконка" hint={CONTENT_CARD_FIELD_HINTS.whyUsIcon}>
              <IncludedCardIconField
                mediaId={mediaId}
                mediaSrc={mediaSrc}
                onMediaChange={(nextMediaId, nextMediaSrc) =>
                  updatePayload({ mediaId: nextMediaId, mediaSrc: nextMediaSrc })
                }
                onClear={() => updatePayload({ mediaId: undefined, mediaSrc: undefined })}
              />
            </FormField>
            <FormField label="Заголовок" hint={CONTENT_CARD_FIELD_HINTS.whyUsTitle}>
              <Input
                placeholder="Design-first подход"
                value={title}
                onChange={(e) => updatePayload({ title: e.target.value })}
              />
            </FormField>
            <FormField label="Описание" hint={CONTENT_CARD_FIELD_HINTS.whyUsDescription}>
              <Textarea
                placeholder="Сначала проектируем UX, потом пишем код — без переделок"
                value={description}
                onChange={(e) => updatePayload({ description: e.target.value })}
                rows={3}
              />
            </FormField>
          </div>
        </FormField>
      );
    }

    case "included":
    case "special-offer": {
      const icon = (card.payload.icon as IncludedCardIcon) ?? "chart";
      const mediaId = typeof card.payload.mediaId === "string" ? card.payload.mediaId : undefined;
      const mediaSrc = typeof card.payload.mediaSrc === "string" ? card.payload.mediaSrc : undefined;
      const title = (card.payload.title as string) ?? "";
      const description = (card.payload.description as string) ?? "";
      const isSpecialOffer = type === "special-offer";

      const updatePayload = (
        patch: Partial<{
          icon: IncludedCardIcon;
          title: string;
          description: string;
          mediaId?: string;
          mediaSrc?: string;
        }>
      ) => {
        const next = {
          icon,
          title,
          description,
          ...(mediaId ? { mediaId } : {}),
          ...(mediaSrc ? { mediaSrc } : {}),
          ...patch,
        };

        if (!next.mediaId && !next.mediaSrc) {
          delete next.mediaId;
          delete next.mediaSrc;
        }

        onChange(syncCardName(card, next));
      };

      return (
        <FormField
          label="Содержимое карточки"
          hint={
            isSpecialOffer
              ? CONTENT_CARD_FIELD_HINTS.specialOfferCardContent
              : CONTENT_CARD_FIELD_HINTS.cardContent
          }
        >
          <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3">
            <FormField
              label="Иконка"
              hint={
                isSpecialOffer
                  ? CONTENT_CARD_FIELD_HINTS.specialOfferIcon
                  : CONTENT_CARD_FIELD_HINTS.includedIcon
              }
            >
              <IncludedCardIconField
                mediaId={mediaId}
                mediaSrc={mediaSrc}
                onMediaChange={(nextMediaId, nextMediaSrc) =>
                  updatePayload({ mediaId: nextMediaId, mediaSrc: nextMediaSrc })
                }
                onClear={() => updatePayload({ mediaId: undefined, mediaSrc: undefined })}
              />
            </FormField>
            <FormField
              label="Заголовок"
              hint={
                isSpecialOffer
                  ? CONTENT_CARD_FIELD_HINTS.specialOfferTitle
                  : CONTENT_CARD_FIELD_HINTS.includedTitle
              }
            >
              <Input
                placeholder={isSpecialOffer ? "Дополнительный месяц гарантии" : "Документирование"}
                value={title}
                onChange={(e) => updatePayload({ title: e.target.value })}
              />
            </FormField>
            <FormField
              label="Описание"
              hint={
                isSpecialOffer
                  ? CONTENT_CARD_FIELD_HINTS.specialOfferDescription
                  : CONTENT_CARD_FIELD_HINTS.includedDescription
              }
            >
              <Textarea
                placeholder={
                  isSpecialOffer
                    ? "Что клиент получит в подарок при подписании в срок"
                    : "Техническая документация и регламенты по итогам проекта"
                }
                value={description}
                onChange={(e) => updatePayload({ description: e.target.value })}
                rows={3}
              />
            </FormField>
          </div>
        </FormField>
      );
    }

    case "awards": {
      const icon = (card.payload.icon as AwardCardIcon) ?? "lightning";
      const title = (card.payload.title as string) ?? "";
      const description = (card.payload.description as string) ?? "";

      const updatePayload = (patch: Partial<{ icon: AwardCardIcon; title: string; description: string }>) => {
        onChange(
          syncCardName(card, {
            icon,
            title,
            description,
            ...patch,
          })
        );
      };

      return (
        <FormField label="Содержимое карточки" hint={CONTENT_CARD_FIELD_HINTS.cardContent}>
          <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3">
            <FormField label="Иконка" hint={CONTENT_CARD_FIELD_HINTS.awardsIcon}>
              <Select value={icon} onValueChange={(value) => value && updatePayload({ icon: value as AwardCardIcon })}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Выберите иконку" />
                </SelectTrigger>
                <SelectContent>
                  {AWARD_CARD_ICON_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Заголовок" hint={CONTENT_CARD_FIELD_HINTS.awardsTitle}>
              <Input placeholder="Фриланс-команда года" value={title} onChange={(e) => updatePayload({ title: e.target.value })} />
            </FormField>
            <FormField label="Описание" hint={CONTENT_CARD_FIELD_HINTS.awardsDescription}>
              <Textarea
                placeholder="1 место в премии «Золотое копьё»"
                value={description}
                onChange={(e) => updatePayload({ description: e.target.value })}
                rows={3}
              />
            </FormField>
          </div>
        </FormField>
      );
    }

    case "articles":
      return <ArticleContentCardFields card={card} onChange={onChange} fieldClassName={fieldClassName} />;

    case "contacts": {
      const icon = (card.payload.icon as ContactCardIcon) ?? "email";
      const channel = (card.payload.channel as string) ?? "";
      const value = (card.payload.value as string) ?? "";

      const updatePayload = (patch: Partial<{ icon: ContactCardIcon; channel: string; value: string }>) => {
        onChange(
          syncCardName(card, {
            icon,
            channel,
            value,
            ...patch,
          })
        );
      };

      return (
        <FormField label="Содержимое карточки" hint={CONTENT_CARD_FIELD_HINTS.cardContent}>
          <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3">
            <FormField label="Канал" hint={CONTENT_CARD_FIELD_HINTS.contactsChannel}>
              <Input placeholder="Email" value={channel} onChange={(e) => updatePayload({ channel: e.target.value })} />
            </FormField>
            <FormField label="Иконка" hint={CONTENT_CARD_FIELD_HINTS.contactsIcon}>
              <Select value={icon} onValueChange={(value) => value && updatePayload({ icon: value as ContactCardIcon })}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Выберите тип" />
                </SelectTrigger>
                <SelectContent>
                  {CONTACT_CARD_ICON_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Ссылка / контакт" hint={CONTENT_CARD_FIELD_HINTS.contactsValue}>
              <Input
                placeholder="hello@makedifference.ru"
                value={value}
                onChange={(e) => updatePayload({ value: e.target.value })}
              />
            </FormField>
          </div>
        </FormField>
      );
    }

    default:
      return null;
  }
}
