"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { useShallow } from "zustand/react/shallow";
import { useLibraryStore } from "@/stores/library-store";
import { TEMPLATE_CONTENT_SECTION_TYPES } from "@/lib/proposals/service-template";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { isRequiredBlockType, normalizeWizardSections, type BlockType } from "@/types";
import { DotsSixVertical, Eye, EyeSlash, LockSimple } from "@phosphor-icons/react";
import { IncludedCardsEditor } from "@/components/proposals/wizard/included-cards-editor";
import { AwardsCardsEditor } from "@/components/proposals/wizard/awards-cards-editor";
import { resolveIncludedContent } from "@/lib/proposals/included-content";
import { resolveAwardsContent } from "@/lib/proposals/awards-content";
import { cn } from "@/lib/utils";

function SortableSection({
  id,
  title,
  type,
  enabled,
  required,
  onToggle,
}: {
  id: string;
  title: string;
  type: string;
  enabled: boolean;
  required: boolean;
  onToggle: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5",
        enabled ? "bg-[var(--base-blue)]" : "bg-[var(--base-blue)] opacity-50"
      )}
    >
      <button
        type="button"
        className="cursor-grab touch-none text-[var(--text-secondary)] hover:text-[var(--accent-blue)]"
        {...attributes}
        {...listeners}
      >
        <DotsSixVertical className="size-5" />
      </button>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-[var(--text-primary)]">{title}</p>
          {required && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-light)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-blue)]">
              <LockSimple className="size-3" weight="bold" />
              Обязательный
            </span>
          )}
        </div>
        <p className="text-xs text-[var(--text-secondary)]">{type}</p>
      </div>
      <div className="flex items-center gap-2">
        {required ? (
          <LockSimple className="size-4 text-[var(--text-secondary)]/70" weight="bold" aria-hidden />
        ) : enabled ? (
          <Eye className="size-4 text-[var(--accent-blue)]" weight="duotone" />
        ) : (
          <EyeSlash className="size-4 text-[var(--text-secondary)]" />
        )}
        {required ? (
          <Switch checked disabled locked aria-label={`${title} — обязательный раздел`} />
        ) : (
          <Switch checked={enabled} onCheckedChange={onToggle} />
        )}
      </div>
    </div>
  );
}

export function StepStructure() {
  const { mode, sections, sectionContentBlockIds, sectionContentByType, setField } = useWizardFields((s) => ({
    mode: s.mode,
    sections: s.sections,
    sectionContentBlockIds: s.sectionContentBlockIds,
    sectionContentByType: s.sectionContentByType,
    setField: s.setField,
  }));
  const contentBlocks = useLibraryStore(useShallow((s) => s.contentBlocks));
  const isTemplate = mode === "template";

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const sorted = [...sections].sort((a, b) => a.order - b.order);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sorted.findIndex((s) => s.id === active.id);
    const newIndex = sorted.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(sorted, oldIndex, newIndex).map((s, i) => ({ ...s, order: i }));
    setField("sections", normalizeWizardSections(reordered));
  };

  const toggleSection = (id: string) => {
    const section = sections.find((s) => s.id === id);
    if (!section || isRequiredBlockType(section.type)) return;

    setField(
      "sections",
      normalizeWizardSections(
        sections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
      )
    );
  };

  const setSectionContentBlock = (type: BlockType, blockId: string | undefined) => {
    const nextBlockIds = { ...sectionContentBlockIds };
    const nextContent = { ...sectionContentByType };

    if (blockId) {
      nextBlockIds[type] = blockId;
      const block = contentBlocks.find((item) => item.id === blockId);
      if (block) {
        nextContent[type] = { ...block.defaultContent };
      }
    } else {
      delete nextBlockIds[type];
      delete nextContent[type];
    }

    setField("sectionContentBlockIds", nextBlockIds);
    setField("sectionContentByType", nextContent);
  };

  const includedSection = sorted.find((section) => section.type === "included" && section.enabled);
  const includedCards = resolveIncludedContent(
    includedSection ? (sectionContentByType.included ?? null) : null
  ).cards;

  const setIncludedCards = (cards: typeof includedCards) => {
    setField("sectionContentByType", {
      ...sectionContentByType,
      included: { cards },
    });
  };

  const awardsSection = sorted.find((section) => section.type === "awards" && section.enabled);
  const awardCards = resolveAwardsContent(
    awardsSection ? (sectionContentByType.awards ?? null) : null
  ).cards;

  const setAwardCards = (cards: typeof awardCards) => {
    setField("sectionContentByType", {
      ...sectionContentByType,
      awards: { cards },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          {isTemplate ? "Структура шаблона" : "Структура КП"}
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {isTemplate
            ? "Порядок разделов, включение блоков и привязка контента из библиотеки."
            : "Порядок разделов одинаков для всех типов проектов — меняется только содержимое блоков. Перетащите разделы для изменения порядка, отключите необязательные."}
        </p>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={sorted.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {sorted.map((section) => (
              <SortableSection
                key={section.id}
                id={section.id}
                title={section.title}
                type={section.type}
                enabled={section.enabled}
                required={isRequiredBlockType(section.type)}
                onToggle={() => toggleSection(section.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {isTemplate && (
        <div className="space-y-3">
          <Label>Контент разделов</Label>
          <div className="space-y-2 rounded-[var(--radius-control)] bg-[var(--base-blue)]/40 p-3">
            {sorted
              .filter(
                (section) =>
                  section.enabled &&
                  TEMPLATE_CONTENT_SECTION_TYPES.includes(section.type as BlockType)
              )
              .map((section) => {
                const blockType = section.type as BlockType;
                const blocksForType = contentBlocks.filter((block) => block.type === blockType);
                if (blocksForType.length === 0) return null;

                return (
                  <div
                    key={section.id}
                    className="space-y-2 rounded-[var(--radius-control)] bg-white p-3"
                  >
                    <p className="text-sm font-medium text-[var(--text-primary)]">{section.title}</p>
                    <Select
                      value={sectionContentBlockIds[blockType] ?? "__none__"}
                      onValueChange={(next) =>
                        setSectionContentBlock(
                          blockType,
                          !next || next === "__none__" ? undefined : next
                        )
                      }
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Контент-блок" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">Без привязки</SelectItem>
                        {blocksForType.map((block) => (
                          <SelectItem key={block.id} value={block.id}>
                            {block.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {includedSection && (
        <div className="space-y-3">
          <Label>{includedSection.title}</Label>
          <p className="text-sm text-[var(--text-secondary)]">
            Карточки с иконкой, заголовком и описанием. Можно сохранить как шаблон в библиотеке контент-блоков.
          </p>
          <div className="rounded-[var(--radius-control)] bg-[var(--base-blue)]/40 p-3">
            <IncludedCardsEditor cards={includedCards} onChange={setIncludedCards} />
          </div>
        </div>
      )}

      {awardsSection && (
        <div className="space-y-3">
          <Label>{awardsSection.title}</Label>
          <p className="text-sm text-[var(--text-secondary)]">
            Награды в формате иконка + заголовок + описание. Можно сохранить как шаблон в библиотеке.
          </p>
          <div className="rounded-[var(--radius-control)] bg-[var(--base-blue)]/40 p-3">
            <AwardsCardsEditor cards={awardCards} onChange={setAwardCards} />
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        <Label>Включено разделов:</Label>
        <span className="font-medium text-[var(--text-primary)]">
          {sections.filter((s) => s.enabled).length} из {sections.length}
        </span>
      </div>
    </div>
  );
}
