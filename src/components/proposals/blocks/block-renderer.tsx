"use client";

import { cloneElement, isValidElement, type ReactNode, useMemo } from "react";
import type { ProposalBlock, ProposalStage, TextCpSegmentType, PaymentScheduleFormat } from "@/types";
import { formatInlineTextToHtml, isLegacyMarkdownTextCpBlock } from "@/lib/proposals/text-cp-formatting";
import { FACT_BADGE_LABELS } from "@/types";
import { useShallow } from "zustand/react/shallow";
import { useLibraryStore } from "@/stores/library-store";
import { formatCurrency, formatDate } from "@/lib/format";
import { getStageWorkDays, sumStageCost, sumStageDays, getGroupCostHeading, getGroupDurationHeading, getStageCostFieldLabel, getStageTimelineLabel, getTotalCostHeadingLabel, getTotalDurationHeadingLabel, type StageCostPrecision } from "@/lib/proposals/stage-pricing";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  DownloadSimple,
  Article,
  CheckCircle,
  Star,
} from "@phosphor-icons/react";
import { MakeDiffLogo } from "@/components/shared/makediff-logo";
import { EmployeeAvatar } from "@/components/library/employee-avatar";
import { PublicTypewriterTitle } from "@/components/proposals/public/public-typewriter-title";
import { PublicStageCard } from "@/components/proposals/public/public-stage-card";
import { withPublicReveal, PublicScrollReveal } from "@/components/proposals/public/public-scroll-reveal";
import { PublicPricingStages } from "@/components/proposals/public/public-pricing-stages";
import { PublicPaymentSchedule } from "@/components/proposals/public/public-payment-schedule";
import { PublicArticlesGrid } from "@/components/proposals/public/public-articles-grid";
import { PublicIncludedGrid } from "@/components/proposals/public/public-included-grid";
import { PublicWhyUsGrid } from "@/components/proposals/public/public-why-us-grid";
import { PublicAwardsGrid } from "@/components/proposals/public/public-awards-grid";
import { PublicCasesGrid } from "@/components/proposals/public/public-cases-grid";
import { PublicTeamGrid } from "@/components/proposals/public/public-team-grid";
import { ContactMethodIcon } from "@/components/proposals/public/contact-method-icon";
import { resolvePaymentBlockRows } from "@/lib/proposals/payment-schedule";
import { resolveIncludedContent } from "@/lib/proposals/included-content";
import { resolveSpecialOfferContent, resolveSelectedSpecialOfferGift } from "@/lib/proposals/special-offer-content";
import { PublicSpecialOfferSection } from "@/components/proposals/public/public-special-offer-section";
import { resolveWhyUsContent } from "@/lib/proposals/why-us-content";
import { resolveAwardsContent } from "@/lib/proposals/awards-content";
import {
  getContactButtonLabel,
  getContactHref,
  resolveContactsContent,
} from "@/lib/proposals/contacts-content";
import type { ContactCardIcon as ContactCardIconType, ContactCard } from "@/types";
import type { CustomPaymentRow } from "@/lib/proposals/payment-schedule";

export type ProposalPreviewVariant = "default" | "public";

interface BlockRendererProps {
  block: ProposalBlock;
  stages?: ProposalStage[];
  totalCost?: number;
  totalDays?: number;
  workStartDate?: string;
  paymentScheduleFormat?: PaymentScheduleFormat;
  customPaymentRows?: CustomPaymentRow[];
  proposalTitle?: string;
  proposalSlug?: string;
  offerStartsAt?: string;
  className?: string;
  variant?: ProposalPreviewVariant;
  proposalContacts?: ContactCard[];
}

interface ContentStageBlock {
  id: string;
  name: string;
  description?: string;
  stages: ProposalStage[];
  stageCostPrecision?: StageCostPrecision;
}

function renderPublicGroupSummary(stages: ProposalStage[], precision: StageCostPrecision) {
  const days = sumStageDays(stages);
  const cost = sumStageCost(stages);

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="cp-card-flat p-8">
        <p className="cp-text-body font-medium text-[var(--cp-text)]/88">
          {getGroupDurationHeading(precision)}
        </p>
        <p className="mt-4 text-[length:var(--cp-heading-stat)] font-medium leading-none tracking-tight text-[var(--cp-blue)]">{days}</p>
        <p className="mt-1 cp-text-body text-[var(--cp-blue)]">рабочих дней</p>
      </div>
      <div className="cp-card-flat p-8">
        <p className="cp-text-body font-medium text-[var(--cp-text)]/88">
          {getGroupCostHeading(precision)}
        </p>
        <p className="mt-4 text-[length:var(--cp-heading-stat)] font-medium leading-none tracking-tight text-[var(--cp-blue)]">
          {formatCurrency(cost).replace(/\s*₽$/, "")}
        </p>
        <p className="mt-1 cp-text-body text-[var(--cp-blue)]">рублей</p>
      </div>
    </div>
  );
}

function renderPublicStageCards(
  stageList: ProposalStage[],
  stageCostPrecision: StageCostPrecision,
  startIndex = 0
) {
  const stageCostLabel = getStageCostFieldLabel(stageCostPrecision);
  const stageTimelineLabel = getStageTimelineLabel(stageCostPrecision);

  return stageList.map((stage, i) => (
    <PublicStageCard
      key={stage.id ?? startIndex + i}
      stage={stage}
      index={startIndex + i}
      stageCostLabel={stageCostLabel}
      stageTimelineLabel={stageTimelineLabel}
    />
  ));
}

function renderPublicGroupedStageCards(
  groups: ContentStageBlock[],
  defaultStageCostPrecision: StageCostPrecision,
  showGroupSummaries = false
) {
  let stageIndex = 0;

  return (
    <div className="space-y-12">
      {groups.map((group) => {
        const groupPrecision = group.stageCostPrecision ?? defaultStageCostPrecision;

        return (
          <div key={group.id} className="space-y-6">
            {group.name && (
              <h4 className="cp-heading-sm">{group.name}</h4>
            )}
            <div className="space-y-6">
              {group.stages.map((stage) => {
                const card = (
                  <PublicStageCard
                    key={stage.id ?? stageIndex}
                    stage={stage}
                    index={stageIndex}
                    stageCostLabel={getStageCostFieldLabel(groupPrecision)}
                    stageTimelineLabel={getStageTimelineLabel(groupPrecision)}
                  />
                );
                stageIndex += 1;
                return card;
              })}
            </div>
            {showGroupSummaries && group.stages.length > 0
              ? renderPublicGroupSummary(group.stages, groupPrecision)
              : null}
          </div>
        );
      })}
    </div>
  );
}

const PUBLIC_BULLET_LIST_CLASS = "space-y-3";

function PublicBullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="size-1.5 shrink-0 rounded-full bg-[var(--cp-blue)]" />
      <span className="cp-text-body text-[var(--cp-text-secondary)]">
        {children}
      </span>
    </li>
  );
}

const PUBLIC_TEXT_H1_CLASS = "cp-heading-base";
const PUBLIC_TEXT_H2_CLASS = "cp-heading-base";
const PUBLIC_TEXT_H3_CLASS = "cp-heading-sm";
const PUBLIC_TEXT_BODY_CLASS = "cp-text-body text-[var(--cp-text-secondary)]";
const PUBLIC_TEXT_CONTENT_CLASS = "cp-text-content";
const PUBLIC_TEXT_STACK_CLASS = "space-y-4";
const PUBLIC_TEXT_PARAGRAPH_STACK_CLASS = "space-y-2";
const PUBLIC_TEXT_FLOW_CLASS = `${PUBLIC_TEXT_CONTENT_CLASS} ${PUBLIC_TEXT_STACK_CLASS}`;
const PUBLIC_REVEAL_STEP_MS = 50;
const PUBLIC_REVEAL_MAX_DELAY_MS = 280;

function getPublicRevealDelay(index: number): number {
  return Math.min(index * PUBLIC_REVEAL_STEP_MS, PUBLIC_REVEAL_MAX_DELAY_MS);
}

function stripDuplicateMarkdownHeading(text: string, title: string): string {
  const normalizedTitle = title.trim();
  if (!normalizedTitle) return text;

  const escaped = normalizedTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(`^#{1,2}\\s+${escaped}\\s*\\n+`), "");
}

function renderPublicTextDocumentTitle(title: string, revealIndex = 0) {
  return withPublicReveal(
    <h1 className={PUBLIC_TEXT_H1_CLASS}>{title}</h1>,
    getPublicRevealDelay(revealIndex)
  );
}

function renderPublicMarkdownText(text: string, documentTitle?: string) {
  const bodyText = documentTitle ? stripDuplicateMarkdownHeading(text, documentTitle) : text;
  const lines = bodyText.split("\n");
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];
  let key = 0;
  let revealIndex = 0;

  const pushElement = (node: React.ReactNode) => {
    elements.push(
      <PublicScrollReveal key={key++} delay={getPublicRevealDelay(revealIndex)}>
        {node}
      </PublicScrollReveal>
    );
    revealIndex += 1;
  };

  if (documentTitle?.trim()) {
    pushElement(<h1 className={PUBLIC_TEXT_H1_CLASS}>{documentTitle}</h1>);
  }

  const flushList = () => {
    if (listItems.length === 0) return;
    pushElement(
      <ul className={PUBLIC_BULLET_LIST_CLASS}>
        {listItems.map((item, index) => (
          <PublicBullet key={index}>
            <span dangerouslySetInnerHTML={{ __html: formatInlineTextToHtml(item) }} />
          </PublicBullet>
        ))}
      </ul>
    );
    listItems = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flushList();
      continue;
    }

    if (trimmed.startsWith("# ") && !trimmed.startsWith("## ")) {
      flushList();
      pushElement(<h1 className={PUBLIC_TEXT_H1_CLASS}>{trimmed.slice(2)}</h1>);
      continue;
    }

    if (trimmed.startsWith("## ")) {
      flushList();
      pushElement(<h2 className={PUBLIC_TEXT_H2_CLASS}>{trimmed.slice(3)}</h2>);
      continue;
    }

    if (trimmed.startsWith("### ")) {
      flushList();
      pushElement(<h3 className={PUBLIC_TEXT_H3_CLASS}>{trimmed.slice(4)}</h3>);
      continue;
    }

    if (trimmed.startsWith("- ")) {
      listItems.push(trimmed.slice(2));
      continue;
    }

    flushList();
    pushElement(
      <p
        className={PUBLIC_TEXT_BODY_CLASS}
        dangerouslySetInnerHTML={{ __html: formatInlineTextToHtml(trimmed) }}
      />
    );
  }

  flushList();
  return <div className={PUBLIC_TEXT_FLOW_CLASS}>{elements}</div>;
}

interface RenderableTextCpSegment {
  type: TextCpSegmentType | "text" | string;
  content: Record<string, unknown>;
}

interface RenderableTextCpBlock {
  segments: RenderableTextCpSegment[];
}

function renderFormattedTextContent(text: string, className: string) {
  const paragraphs = text.split(/\n\n+/).filter(Boolean);
  if (paragraphs.length === 0) {
    return null;
  }

  return paragraphs.map((paragraph, index) => (
    <p
      key={index}
      className={className}
      dangerouslySetInnerHTML={{ __html: formatInlineTextToHtml(paragraph) }}
    />
  ));
}

function FormattedInlineText({
  text,
  className,
}: {
  text: string;
  className: string;
}) {
  return <span dangerouslySetInnerHTML={{ __html: formatInlineTextToHtml(text) }} />;
}

function renderTextCpSegment(
  segment: RenderableTextCpSegment,
  index: number,
  variant: ProposalPreviewVariant
) {
  const isPublic = variant === "public";
  let content: React.ReactNode;

  if (segment.type === "heading") {
    const level = (segment.content.level as number) ?? 2;
    const text = (segment.content.text as string) ?? "";
    if (isPublic) {
      const headingClass =
        level === 1
          ? PUBLIC_TEXT_H1_CLASS
          : level === 3
            ? PUBLIC_TEXT_H3_CLASS
            : PUBLIC_TEXT_H2_CLASS;
      const Tag = level === 1 ? "h1" : level === 3 ? "h3" : "h2";
      content = <Tag className={headingClass}>{text}</Tag>;
    } else if (level === 1) {
      content = <h1 className="text-2xl font-bold">{text}</h1>;
    } else if (level === 3) {
      content = <h4 className="text-base font-semibold">{text}</h4>;
    } else {
      content = <h2 className="text-xl font-semibold">{text}</h2>;
    }
  } else if (segment.type === "bullet-list") {
    const items = (segment.content.items as string[]) ?? [];
    if (isPublic) {
      content = (
        <ul className={PUBLIC_BULLET_LIST_CLASS}>
          {items.map((item, i) => (
            <PublicBullet key={i}>
              <FormattedInlineText text={item} className="" />
            </PublicBullet>
          ))}
        </ul>
      );
    } else {
      content = (
        <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--text-secondary)]">
          {items.map((item, i) => (
            <li key={i}>
              <FormattedInlineText text={item} className="" />
            </li>
          ))}
        </ul>
      );
    }
  } else if (segment.type === "numbered-list") {
    const items = (segment.content.items as string[]) ?? [];
    if (isPublic) {
      content = (
        <ol className="list-decimal space-y-3 pl-8 marker:text-[var(--cp-blue)]">
          {items.map((item, i) => (
            <li key={i} className={PUBLIC_TEXT_BODY_CLASS}>
              <FormattedInlineText text={item} className="" />
            </li>
          ))}
        </ol>
      );
    } else {
      content = (
        <ol className="list-decimal space-y-1 pl-5 text-sm text-[var(--text-secondary)]">
          {items.map((item, i) => (
            <li key={i}>
              <FormattedInlineText text={item} className="" />
            </li>
          ))}
        </ol>
      );
    }
  } else {
    const text = (segment.content.text as string) ?? "";
    const textClass = isPublic
      ? PUBLIC_TEXT_BODY_CLASS
      : "text-sm leading-relaxed text-[var(--text-secondary)]";
    const isTextBlock =
      segment.type === "paragraph" || segment.type === "text" || isLegacyMarkdownTextCpBlock(segment.type);

    if (isTextBlock) {
      content = (
        <div className={isPublic ? PUBLIC_TEXT_PARAGRAPH_STACK_CLASS : undefined}>
          {renderFormattedTextContent(text, textClass)}
        </div>
      );
    } else {
      content = <p className={`whitespace-pre-wrap ${textClass}`}>{text}</p>;
    }
  }

  if (isPublic) {
    return (
      <PublicScrollReveal key={index} delay={getPublicRevealDelay(index)}>
        {content}
      </PublicScrollReveal>
    );
  }

  if (isValidElement(content)) {
    return cloneElement(content, { key: index });
  }

  return content;
}

function TextCpStructuredContent({
  textBlocks,
  legacyBlocks,
  variant,
}: {
  textBlocks?: RenderableTextCpBlock[];
  legacyBlocks?: RenderableTextCpSegment[];
  variant: ProposalPreviewVariant;
}) {
  const isPublic = variant === "public";
  const blockGap = isPublic ? PUBLIC_TEXT_STACK_CLASS : "space-y-4";
  const segmentGap = isPublic ? PUBLIC_TEXT_STACK_CLASS : "space-y-4";

  if (textBlocks?.length) {
    return (
      <div className={blockGap}>
        {textBlocks.map((block, blockIndex) => (
          <div key={blockIndex} className={segmentGap}>
            {block.segments.map((segment, segmentIndex) =>
              renderTextCpSegment(segment, segmentIndex, variant)
            )}
          </div>
        ))}
      </div>
    );
  }

  const segments = legacyBlocks ?? [];
  return (
    <div className={segmentGap}>
      {segments.map((segment, index) => renderTextCpSegment(segment, index, variant))}
    </div>
  );
}

export function BlockRenderer({
  block,
  stages = [],
  totalCost,
  totalDays,
  workStartDate,
  paymentScheduleFormat,
  customPaymentRows,
  proposalTitle = "",
  proposalSlug = "",
  offerStartsAt,
  className,
  variant = "default",
  proposalContacts = [],
}: BlockRendererProps) {
  const isPublic = variant === "public";
  const { employees, cases, paymentSchedules } = useLibraryStore(
    useShallow((s) => ({
      employees: s.employees,
      cases: s.cases,
      paymentSchedules: s.paymentSchedules,
    }))
  );

  if (!block.visible) return null;

  const content = block.content;

  const sectionTitleClass = isPublic
    ? `mb-8 ${PUBLIC_TEXT_H1_CLASS}`
    : "mb-3 text-lg font-semibold text-[var(--text-primary)]";

  const hideSectionTitle =
    isPublic &&
    (block.type === "text" ||
      block.type === "pricing" ||
      block.type === "team" ||
      block.type === "awards" ||
      block.type === "why-us");

  const wrapper = (
    children: ReactNode,
    options?: { skipBodyReveal?: boolean; bodyDelay?: number }
  ) => (
    <section className={className} data-block-type={block.type}>
      {!hideSectionTitle &&
        block.type !== "cover" &&
        block.type !== "divider" &&
        block.type !== "heading" &&
        (isPublic ? (
          withPublicReveal(<h3 className={sectionTitleClass}>{block.title}</h3>, 0)
        ) : (
          <h3 className={sectionTitleClass}>{block.title}</h3>
        ))}
      {isPublic && !options?.skipBodyReveal
        ? withPublicReveal(children, options?.bodyDelay ?? 70)
        : children}
    </section>
  );

  switch (block.type) {
    case "cover": {
      const projectTitle = (content.projectTitle as string) ?? block.title;
      const clientName = (content.clientName as string) ?? "";
      const subtitle = (content.subtitle as string) ?? "Коммерческое предложение";
      if (isPublic) {
        return (
          <section
            className={`rounded-[var(--cp-radius-hero)] px-[52px] pt-[60px] pb-[70px] text-[#fcfdff] ${className ?? ""}`}
            data-block-type="cover"
            style={{
              background: "var(--cp-blue)",
            }}
          >
            {withPublicReveal(
              <div className="mb-12 flex items-center justify-between gap-4">
                <p className="cp-text-body tracking-tight text-white/80">
                  {subtitle}
                </p>
                <MakeDiffLogo variant="full" tone="light" className="h-7" />
              </div>,
              0
            )}
            <PublicTypewriterTitle
              text={projectTitle}
              className="text-[length:var(--cp-heading-cover)] font-medium leading-[1.05] tracking-[-0.04em]"
            />
            {clientName
              ? withPublicReveal(
                  <p className="mt-4 cp-text-body text-white/90">{clientName}</p>,
                  140
                )
              : null}
          </section>
        );
      }

      return (
        <section
          className={`rounded-[var(--radius-card)] bg-gradient-to-br from-[var(--accent-blue)] to-[var(--accent-blue-dark)] p-8 text-white ${className ?? ""}`}
        >
          <p className="text-sm font-medium opacity-80">{subtitle}</p>
          <h1 className="mt-2 text-2xl font-bold">{projectTitle}</h1>
          {clientName && <p className="mt-3 text-base opacity-90">{clientName}</p>}
        </section>
      );
    }

    case "heading": {
      const level = (content.level as number) ?? 2;
      const text = (content.text as string) ?? block.title;
      if (isPublic) {
        const headingClass =
          level === 1
            ? PUBLIC_TEXT_H1_CLASS
            : level === 3
              ? PUBLIC_TEXT_H3_CLASS
              : PUBLIC_TEXT_H2_CLASS;
        const Tag = level === 1 ? "h1" : level === 3 ? "h4" : "h2";
        return (
          <section className={className} data-block-type={block.type}>
            {withPublicReveal(<Tag className={headingClass}>{text}</Tag>, 0)}
          </section>
        );
      }
      if (level === 1) return wrapper(<h1 className="text-2xl font-bold">{text}</h1>);
      if (level === 3) return wrapper(<h4 className="text-base font-semibold">{text}</h4>);
      return wrapper(<h2 className="text-xl font-semibold">{text}</h2>);
    }

    case "text": {
      const textBlocks = content.textBlocks as RenderableTextCpBlock[] | undefined;
      const legacyBlocks = content.blocks as RenderableTextCpSegment[] | undefined;
      if (textBlocks?.length || legacyBlocks?.length) {
        return wrapper(
          <div className={isPublic ? PUBLIC_TEXT_FLOW_CLASS : undefined}>
            {isPublic && block.title ? renderPublicTextDocumentTitle(block.title, 0) : null}
            <TextCpStructuredContent
              textBlocks={textBlocks}
              legacyBlocks={legacyBlocks}
              variant={variant}
            />
          </div>,
          { skipBodyReveal: isPublic }
        );
      }

      const text = (content.text as string) ?? "";
      const useMarkdown = isPublic && /^(# |## |### |- )/m.test(text);

      return wrapper(
        useMarkdown ? (
          renderPublicMarkdownText(text, block.title)
        ) : (
          <div className={isPublic ? PUBLIC_TEXT_FLOW_CLASS : undefined}>
            {isPublic && block.title ? renderPublicTextDocumentTitle(block.title, 0) : null}
            {isPublic ? (
              <PublicScrollReveal delay={getPublicRevealDelay(block.title ? 1 : 0)}>
                <p className={`whitespace-pre-wrap ${PUBLIC_TEXT_BODY_CLASS}`}>{text}</p>
              </PublicScrollReveal>
            ) : (
              <p
                className={
                  isPublic
                    ? `whitespace-pre-wrap ${PUBLIC_TEXT_BODY_CLASS}`
                    : "whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]"
                }
              >
                {text}
              </p>
            )}
          </div>
        ),
        { skipBodyReveal: isPublic }
      );
    }

    case "bullet-list": {
      const items = (content.items as string[]) ?? [];
      if (isPublic) {
        return wrapper(
          <ul className={PUBLIC_BULLET_LIST_CLASS}>
            {items.map((item, i) => (
              <PublicBullet key={i}>{item}</PublicBullet>
            ))}
          </ul>
        );
      }
      return wrapper(
        <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--text-secondary)]">
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    }

    case "benefits": {
      const items = (content.items as string[]) ?? [];
      if (isPublic) {
        return wrapper(
          <ul className={PUBLIC_BULLET_LIST_CLASS}>
            {items.map((item, i) => (
              <PublicBullet key={i}>{item}</PublicBullet>
            ))}
          </ul>
        );
      }
      return wrapper(
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
              <CheckCircle className="mt-0.5 size-4 shrink-0 text-[var(--success)]" weight="fill" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    }

    case "why-us": {
      const { cards } = resolveWhyUsContent(content);

      if (isPublic) {
        return wrapper(<PublicWhyUsGrid cards={cards} title={block.title} />);
      }

      return wrapper(
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex h-full flex-col gap-2 rounded-[var(--radius-control)] border border-[var(--border-custom)] p-4"
            >
              <p className="font-semibold text-[var(--text-primary)]">{card.title}</p>
              {card.description ? (
                <p className="text-sm text-[var(--text-secondary)]">{card.description}</p>
              ) : null}
            </div>
          ))}
        </div>
      );
    }

    case "included": {
      const { cards } = resolveIncludedContent(content);

      if (isPublic) {
        return wrapper(<PublicIncludedGrid cards={cards} />);
      }

      return wrapper(
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex h-full flex-col gap-2 rounded-[var(--radius-control)] border border-[var(--border-custom)] p-4"
            >
              <p className="font-semibold text-[var(--text-primary)]">{card.title}</p>
              {card.description ? (
                <p className="text-sm text-[var(--text-secondary)]">{card.description}</p>
              ) : null}
            </div>
          ))}
        </div>
      );
    }

    case "special-offer": {
      const { offerDeadlineDays, introText, cards, selectedGiftId } = resolveSpecialOfferContent(content);
      const gift = resolveSelectedSpecialOfferGift(cards, selectedGiftId);

      if (isPublic) {
        if (!gift) {
          return null;
        }

        return (
          <PublicSpecialOfferSection
            offerDeadlineDays={offerDeadlineDays}
            introText={introText}
            gift={gift}
            offerStartsAt={offerStartsAt}
          />
        );
      }

      return wrapper(
        <div className="space-y-4">
          <p className="rounded-[var(--radius-control)] bg-[var(--accent-light)] px-4 py-3 text-sm text-[var(--text-secondary)]">
            {introText}
          </p>
          {gift ? (
            <div className="rounded-[var(--radius-control)] border border-[var(--border-custom)] p-4">
              <p className="font-semibold text-[var(--text-primary)]">{gift.title}</p>
              {gift.description ? (
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{gift.description}</p>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">Подарок не выбран</p>
          )}
        </div>
      );
    }

    case "awards": {
      const { cards, subtitle } = resolveAwardsContent(content);

      if (isPublic) {
        return wrapper(<PublicAwardsGrid cards={cards} title={block.title} subtitle={subtitle} />);
      }

      return wrapper(
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex h-full flex-col gap-2 rounded-[var(--radius-control)] border border-[var(--border-custom)] p-4"
            >
              <p className="font-semibold text-[var(--text-primary)]">{card.title}</p>
              {card.description ? (
                <p className="text-sm whitespace-pre-line text-[var(--text-secondary)]">{card.description}</p>
              ) : null}
            </div>
          ))}
        </div>
      );
    }

    case "features": {
      const items = (content.items as string[]) ?? [];
      return wrapper(
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item, i) => (
            <div
              key={i}
              className={
                isPublic
                  ? `cp-card px-4 py-3 ${PUBLIC_TEXT_BODY_CLASS} text-[var(--cp-text)]`
                  : "rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              }
            >
              {item}
            </div>
          ))}
        </div>
      );
    }

    case "stages": {
      const contentStageBlocks = content.stageBlocks as ContentStageBlock[] | undefined;
      const blockStages = (content.stages as ProposalStage[]) ?? stages;
      const stageCostPrecision =
        (content.stageCostPrecision as StageCostPrecision | undefined) ?? "approximate";

      if (contentStageBlocks && contentStageBlocks.length > 0) {
        if (isPublic) {
          return wrapper(renderPublicGroupedStageCards(contentStageBlocks, stageCostPrecision));
        }
        return wrapper(
          <div className="space-y-6">
            {contentStageBlocks.map((group) => (
              <div key={group.id} className="space-y-3">
                <h4 className="text-base font-semibold text-[var(--text-primary)]">{group.name}</h4>
                {group.stages.map((stage, i) => (
                  <div key={stage.id ?? i} className="rounded-[var(--radius-control)] border border-[var(--border-custom)] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[var(--text-primary)]">
                        {i + 1}. {stage.name}
                      </span>
                      <span className="text-xs text-[var(--text-secondary)]">{getStageWorkDays(stage)} раб. дн.</span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{stage.description}</p>
                    {stage.result && (
                      <p className="mt-2 text-xs text-[var(--accent-blue)]">Результат: {stage.result}</p>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        );
      }

      if (isPublic) {
        return wrapper(
          <div className="space-y-6">{renderPublicStageCards(blockStages, stageCostPrecision)}</div>
        );
      }
      return wrapper(
        <div className="space-y-3">
          {blockStages.map((stage, i) => (
            <div
              key={stage.id ?? i}
              className="rounded-[var(--radius-control)] border border-[var(--border-custom)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[var(--text-primary)]">
                  {i + 1}. {stage.name}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">{getStageWorkDays(stage)} раб. дн.</span>
              </div>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{stage.description}</p>
              {stage.result && (
                <p className="mt-2 text-xs text-[var(--accent-blue)]">Результат: {stage.result}</p>
              )}
            </div>
          ))}
        </div>
      );
    }

    case "result": {
      const text = (content.text as string) ?? "";
      return wrapper(
        <div
          className={
            isPublic
              ? `cp-card-flat p-6 ${PUBLIC_TEXT_BODY_CLASS}`
              : "rounded-[var(--radius-control)] bg-[var(--accent-light)] p-4 text-sm text-[var(--text-primary)]"
          }
        >
          {text}
        </div>
      );
    }

    case "pricing": {
      const cost = (content.totalCost as number) ?? totalCost ?? 0;
      const subtotalCost = (content.subtotalCost as number) ?? cost;
      const discountAmount = (content.discountAmount as number) ?? 0;
      const pricingStages = (content.stages as ProposalStage[]) ?? stages;
      const contentStageBlocks = content.stageBlocks as ContentStageBlock[] | undefined;
      const stageCostPrecision =
        (content.stageCostPrecision as StageCostPrecision | undefined) ?? "approximate";
      const totalCostHeading = getTotalCostHeadingLabel(stageCostPrecision);
      const totalDurationHeading = getTotalDurationHeadingLabel(stageCostPrecision);
      const legacyWeeks = content.totalWeeks as number | undefined;
      const days =
        (content.totalDays as number) ??
        totalDays ??
        (pricingStages.length > 0 ? sumStageDays(pricingStages) : legacyWeeks ? legacyWeeks * 5 : 0);

      const pricingBreakdown =
        contentStageBlocks && contentStageBlocks.length > 0 ? (
          <div className="space-y-4">
            {contentStageBlocks.map((group) => (
              <div key={group.id} className="space-y-2">
                <p className={isPublic ? "text-lg font-medium text-[var(--cp-text)]" : "text-sm font-semibold text-[var(--text-primary)]"}>
                  {group.name}
                </p>
                {group.stages.map((stage) => (
                  <div key={stage.id} className={isPublic ? "flex justify-between text-lg" : "flex justify-between text-sm"}>
                    <span className="text-[var(--cp-text-secondary)]">{stage.name}</span>
                    <span className={isPublic ? "font-medium text-[var(--cp-text)]" : "font-medium text-[var(--text-primary)]"}>
                      {formatCurrency(stage.cost)}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : pricingStages.length > 0 ? (
          <div className="space-y-2">
            {pricingStages.map((stage) => (
              <div key={stage.id} className={isPublic ? "flex justify-between text-lg" : "flex justify-between text-sm"}>
                <span className="text-[var(--cp-text-secondary)]">{stage.name}</span>
                <span className={isPublic ? "font-medium text-[var(--cp-text)]" : "font-medium text-[var(--text-primary)]"}>
                  {formatCurrency(stage.cost)}
                </span>
              </div>
            ))}
          </div>
        ) : null;

      const hasGroupedSummaries =
        Boolean(contentStageBlocks && contentStageBlocks.length > 1);

      if (isPublic) {
        const stageGroups =
          contentStageBlocks?.map((group) => ({
            id: group.id,
            name: group.name,
            stages: group.stages,
            stageCostPrecision: group.stageCostPrecision,
          })) ?? [];

        return wrapper(
          <PublicPricingStages
            title={block.title}
            stageGroups={stageGroups}
            flatStages={pricingStages}
            defaultStageCostPrecision={stageCostPrecision}
            showGroupSummaries={hasGroupedSummaries}
            totalCost={cost}
            subtotalCost={subtotalCost}
            discountAmount={discountAmount}
            totalDays={days}
            proposalTitle={proposalTitle}
            proposalSlug={proposalSlug}
            workStartDate={workStartDate}
            paymentScheduleFormat={paymentScheduleFormat}
            customPaymentRows={customPaymentRows}
            contacts={proposalContacts}
          />
        );
      }
      return wrapper(
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <div className="rounded-[var(--radius-control)] bg-[var(--accent-light)] px-4 py-3">
              <p className="text-xs text-[var(--text-secondary)]">{totalCostHeading}</p>
              {discountAmount > 0 && (
                <p className="text-sm text-[var(--text-secondary)] line-through opacity-60">
                  {formatCurrency(subtotalCost)}
                </p>
              )}
              <p className="text-xl font-bold text-[var(--accent-blue)]">{formatCurrency(cost)}</p>
              {discountAmount > 0 && (
                <p className="mt-1 text-xs text-[var(--success)]">Скидка −{formatCurrency(discountAmount)}</p>
              )}
            </div>
            <div className="rounded-[var(--radius-control)] bg-[var(--accent-light)] px-4 py-3">
              <p className="text-xs text-[var(--text-secondary)]">Срок</p>
              <p className="text-xl font-bold text-[var(--text-primary)]">{days} раб. дн.</p>
            </div>
          </div>
          {pricingBreakdown}
        </div>
      );
    }

    case "payment": {
      const legacyScheduleId = (content.scheduleId as string) ?? "";
      const resolved = resolvePaymentBlockRows({
        content,
        stages,
        workStartDate,
        paymentScheduleFormat,
        customRows: customPaymentRows,
      });
      const legacySchedule = paymentSchedules.find((p) => p.id === legacyScheduleId);

      if (isPublic) {
        const paymentStages = (content.stages as ProposalStage[] | undefined) ?? stages;
        const paymentCustomRows =
          (content.customRows as CustomPaymentRow[] | undefined) ?? customPaymentRows ?? [];

        return wrapper(
          <PublicPaymentSchedule
            rows={resolved.rows}
            workStartDate={resolved.workStartDate}
            format={resolved.format}
            stages={paymentStages}
            customRows={paymentCustomRows}
          />
        );
      }

      const rows = resolved.rows;
      const workStartDateValue = resolved.workStartDate;
      const format = resolved.format;

      if (rows.length > 0) {
        const totalAmount = rows.reduce((sum, row) => sum + row.amount, 0);
        return wrapper(
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">График оплаты</p>
                {workStartDateValue && (
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Примерная дата начала работ: {formatDate(workStartDateValue)}
                  </p>
                )}
              </div>
              <p className="text-sm font-semibold text-[var(--accent-blue)]">
                Итого: {formatCurrency(totalAmount)}
              </p>
            </div>
            <div className="overflow-hidden rounded-[var(--radius-control)] border border-[var(--border-custom)]">
              <div className="grid grid-cols-[120px_1fr_120px] gap-3 border-b border-[var(--border-custom)] bg-[var(--base-blue)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)]">
                <span>Дата</span>
                <span>Описание</span>
                <span className="text-right">Сумма</span>
              </div>
              {rows.map((row, index) => (
                <div
                  key={`${row.date}-${index}`}
                  className="grid grid-cols-[120px_1fr_120px] gap-3 border-b border-[var(--border-custom)] px-3 py-2.5 text-sm last:border-b-0"
                >
                  <span className="text-[var(--text-primary)]">{formatDate(row.date)}</span>
                  <span className="text-[var(--text-secondary)]">{row.label}</span>
                  <span className="text-right font-medium text-[var(--text-primary)]">
                    {formatCurrency(row.amount)}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {format === "custom" ? "Индивидуальный график" : "50/50 по этапам"}
            </p>
          </div>
        );
      }

      return wrapper(
        <div className="space-y-4">
          {legacySchedule ? (
            <>
              <p className={isPublic ? `cp-heading-sm text-[var(--cp-text)]` : "text-sm font-medium text-[var(--text-primary)]"}>
                {legacySchedule.name}
              </p>
              <p className={isPublic ? PUBLIC_TEXT_BODY_CLASS : "text-xs text-[var(--text-secondary)]"}>
                {legacySchedule.description}
              </p>
              {legacySchedule.items.map((item, i) => (
                <div
                  key={i}
                  className={
                    isPublic
                      ? `cp-card flex items-center justify-between px-4 py-3 ${PUBLIC_TEXT_BODY_CLASS} text-[var(--cp-text)]`
                      : "flex items-center justify-between rounded-[var(--radius-control)] border border-[var(--border-custom)] px-3 py-2 text-sm"
                  }
                >
                  <span className={isPublic ? "text-[var(--cp-text)]" : "text-[var(--text-primary)]"}>
                    {item.moment}
                  </span>
                  <Badge
                    variant="secondary"
                    className={isPublic ? "bg-[var(--cp-blue-light)] text-[var(--cp-blue)] border-0" : ""}
                  >
                    {item.percent}%
                  </Badge>
                </div>
              ))}
            </>
          ) : (
            <p className={isPublic ? PUBLIC_TEXT_BODY_CLASS : "text-sm text-[var(--text-secondary)]"}>
              График оплаты не выбран
            </p>
          )}
        </div>
      );
    }

    case "team": {
      const memberIds = (content.memberIds as string[]) ?? [];
      const members = employees.filter((e) => memberIds.includes(e.id));

      if (isPublic) {
        return wrapper(<PublicTeamGrid members={members} title={block.title} />);
      }

      return wrapper(
        <div className="grid gap-4 sm:grid-cols-2">
          {members.map((emp) => (
            <div
              key={emp.id}
              className="rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3"
            >
              <EmployeeAvatar employee={emp} size="md" className="mb-2" />
              <p className="font-medium text-[var(--text-primary)]">{emp.name}</p>
              <p className="text-xs text-[var(--accent-blue)]">{emp.role}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{emp.description}</p>
            </div>
          ))}
        </div>
      );
    }

    case "cases": {
      const caseIds = (content.caseIds as string[]) ?? [];
      const selectedCases = cases.filter((c) => caseIds.includes(c.id));

      if (isPublic) {
        return wrapper(<PublicCasesGrid cases={selectedCases} />);
      }

      return wrapper(
        <div className="grid gap-4 sm:grid-cols-2">
          {selectedCases.map((c) => (
            <div
              key={c.id}
              className="rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3"
            >
              <p className="font-medium text-[var(--text-primary)]">{c.title}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{c.description}</p>
            </div>
          ))}
        </div>
      );
    }

    case "articles": {
      const articles =
        (content.articles as Array<{
          title: string;
          url: string;
          description?: string;
          date?: string;
          imageUrl?: string;
        }>) ?? [];

      if (isPublic) {
        return wrapper(<PublicArticlesGrid articles={articles} />);
      }

      return wrapper(
        <div className="grid gap-4 sm:grid-cols-2">
          {articles.map((article, i) => (
            <div
              key={article.url ?? i}
              className="flex h-full flex-col gap-2 rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3"
            >
              <div className="flex items-start gap-3">
                <Article className="mt-0.5 size-4 shrink-0 text-[var(--accent-blue)]" weight="duotone" />
                <div className="min-w-0 flex-1">
                  {article.url ? (
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-blue)]"
                    >
                      {article.title}
                    </a>
                  ) : (
                    <p className="font-medium text-[var(--text-primary)]">{article.title}</p>
                  )}
                  {article.description && (
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{article.description}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    case "guarantees": {
      const period = (content.period as string) ?? "";
      const text = (content.text as string) ?? "";
      return wrapper(
        <div
          className={
            isPublic
              ? "cp-card-flat p-6"
              : "rounded-[var(--radius-control)] border border-[var(--success)]/30 bg-[var(--success-bg)] p-4"
          }
        >
          {period && (
            <p
              className={
                isPublic
                  ? "cp-heading-sm text-[var(--cp-blue)]"
                  : "font-medium text-[var(--success)]"
              }
            >
              Гарантия: {period}
            </p>
          )}
          <p
            className={
              isPublic
                ? PUBLIC_TEXT_BODY_CLASS
                : "mt-1 text-sm text-[var(--text-secondary)]"
            }
          >
            {text}
          </p>
        </div>
      );
    }

    case "contacts": {
      const { contacts } = resolveContactsContent(content);
      const visibleContacts = contacts.filter((contact) => contact.value.trim());
      const socialLinks = (content.socialLinks as Array<{ label: string; url: string }> | undefined) ?? [];
      const socialTitle = (content.socialTitle as string) ?? "Мы в сети";
      const contactButtonClass = "cp-btn-light cp-btn min-h-[56px] min-w-[200px]";
      const isExternalContact = (icon: ContactCardIconType) =>
        icon === "telegram" || icon === "max" || icon === "link";

      if (isPublic) {
        return wrapper(
          <div className="space-y-10">
            <div className="flex flex-wrap gap-4">
              {visibleContacts.map((contact) => (
                <a
                  key={contact.id}
                  href={getContactHref(contact)}
                  {...(isExternalContact(contact.icon)
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className={contactButtonClass}
                >
                  <ContactMethodIcon icon={contact.icon} className="size-6" />
                  {getContactButtonLabel(contact)}
                </a>
              ))}
            </div>

            {socialLinks.length > 0 ? (
              <div className="space-y-4">
                <h4 className="cp-heading-sm">{socialTitle}</h4>
                <div className="flex flex-wrap gap-4">
                  {socialLinks.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cp-btn-light cp-btn min-h-[56px] min-w-[200px]"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        );
      }

      return wrapper(
        <div className="space-y-2 text-sm">
          {visibleContacts.map((contact) => (
            <p key={contact.id} className="flex items-center gap-2 text-[var(--text-secondary)]">
              <ContactMethodIcon icon={contact.icon} className="size-4" />
              {getContactButtonLabel(contact)}
            </p>
          ))}
        </div>
      );
    }

    case "cta": {
      const label = (content.label as string) ?? "Связаться с нами";
      const description = (content.description as string) ?? "";
      return wrapper(
        <div
          className={
            isPublic
              ? "cp-card-flat p-8 text-center"
              : "rounded-[var(--radius-card)] bg-[var(--accent-light)] p-6 text-center"
          }
        >
          <Star className="mx-auto size-8 text-[var(--cp-blue)]" weight="fill" />
          <p className={isPublic ? "mt-3 cp-heading-sm text-[var(--cp-text)]" : "mt-2 font-semibold text-[var(--text-primary)]"}>
            {label}
          </p>
          {description && (
            <p className={isPublic ? `mt-2 ${PUBLIC_TEXT_BODY_CLASS}` : "mt-1 text-sm text-[var(--text-secondary)]"}>
              {description}
            </p>
          )}
        </div>
      );
    }

    case "pdf-download": {
      const label = (content.label as string) ?? "Скачать PDF";
      if (isPublic) {
        return wrapper(
          <div className="cp-btn-white cp-btn inline-flex min-h-[48px] px-6">
            <DownloadSimple className="size-5" weight="bold" />
            {label}
          </div>
        );
      }
      return wrapper(
        <div className="flex items-center gap-2 rounded-[var(--radius-control)] border border-dashed border-[var(--accent-blue)] px-4 py-3 text-sm text-[var(--accent-blue)]">
          <DownloadSimple className="size-4" />
          {label}
        </div>
      );
    }

    case "divider":
      if (isPublic) {
        return <div className={`my-4 h-px bg-[var(--cp-border-blue)] ${className ?? ""}`} />;
      }
      return <Separator className={className} />;

    case "custom":
    default: {
      const text = (content.text as string) ?? JSON.stringify(content);
      const badge = content.badge as string | undefined;
      return wrapper(
        <div className={isPublic ? "cp-card p-6" : undefined}>
          {badge && (
            <Badge
              variant="outline"
              className={
                isPublic
                  ? "mb-3 border-[var(--cp-border-blue)] bg-[var(--cp-blue-light)] text-[var(--cp-blue)]"
                  : "mb-2"
              }
            >
              {FACT_BADGE_LABELS[badge as keyof typeof FACT_BADGE_LABELS] ?? badge}
            </Badge>
          )}
          <p
            className={
              isPublic
                ? PUBLIC_TEXT_BODY_CLASS
                : "text-sm text-[var(--text-secondary)]"
            }
          >
            {text}
          </p>
        </div>
      );
    }
  }
}

interface ProposalPreviewProps {
  blocks: ProposalBlock[];
  stages?: ProposalStage[];
  totalCost?: number;
  totalDays?: number;
  workStartDate?: string;
  paymentScheduleFormat?: PaymentScheduleFormat;
  customPaymentRows?: CustomPaymentRow[];
  proposalTitle?: string;
  proposalSlug?: string;
  offerStartsAt?: string;
  variant?: ProposalPreviewVariant;
}

export function ProposalPreview({
  blocks,
  stages,
  totalCost,
  totalDays,
  workStartDate,
  paymentScheduleFormat,
  customPaymentRows,
  proposalTitle = "",
  proposalSlug = "",
  offerStartsAt,
  variant = "default",
}: ProposalPreviewProps) {
  const sorted = [...blocks]
    .filter((b) => b.visible)
    .filter((b) => !(variant === "public" && b.type === "pdf-download"))
    .sort((a, b) => a.order - b.order);
  const isPublic = variant === "public";
  const proposalContacts = useMemo(() => {
    const contactsBlock = blocks.find((block) => block.visible && block.type === "contacts");
    return resolveContactsContent(contactsBlock?.content).contacts.filter((contact) => contact.value.trim());
  }, [blocks]);

  return (
    <div className={isPublic ? "public-proposal-blocks" : "space-y-6"}>
      {sorted.map((block) => (
        <BlockRenderer
          key={block.id}
          block={block}
          stages={stages}
          totalCost={totalCost}
          totalDays={totalDays}
          workStartDate={workStartDate}
          paymentScheduleFormat={paymentScheduleFormat}
          customPaymentRows={customPaymentRows}
          proposalTitle={proposalTitle}
          proposalSlug={proposalSlug}
          offerStartsAt={offerStartsAt}
          variant={variant}
          proposalContacts={isPublic ? proposalContacts : undefined}
        />
      ))}
    </div>
  );
}
