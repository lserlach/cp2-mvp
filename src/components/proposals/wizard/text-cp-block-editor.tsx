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
import type { TextCpStructureBlock } from "@/types";
import {
  createEmptyTextCpBlock,
  normalizeTextCpBlockOrders,
} from "@/lib/proposals/text-cp-structure";
import { Button } from "@/components/ui/button";
import { TextCpRichTextEditor } from "./text-cp-rich-text-editor";
import { cn } from "@/lib/utils";
import { DotsSixVertical, Plus, Trash } from "@phosphor-icons/react";

interface TextCpBlockEditorProps {
  blocks: TextCpStructureBlock[];
  onChange: (blocks: TextCpStructureBlock[]) => void;
  showHeaderActions?: boolean;
}

function SortableTextCpBlock({
  block,
  index,
  onUpdate,
  onRemove,
  canRemove,
}: {
  block: TextCpStructureBlock;
  index: number;
  onUpdate: (block: TextCpStructureBlock) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-xl border border-[var(--border-custom)] bg-white p-3 shadow-[var(--shadow-soft)]"
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="cursor-grab touch-none text-[var(--text-secondary)] hover:text-[var(--accent-blue)]"
          {...attributes}
          {...listeners}
        >
          <DotsSixVertical className="size-5" />
        </button>
        <span className="text-sm font-semibold text-[var(--text-primary)]">Текстовый блок {index + 1}</span>
        <div className="flex-1" />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          disabled={!canRemove}
          aria-label="Удалить текстовый блок"
        >
          <Trash className="size-4" />
        </Button>
      </div>

      <TextCpRichTextEditor
        value={block.content}
        onChange={(content) => onUpdate({ ...block, content })}
        placeholder="Заголовки, текст, списки и форматирование — всё в одном поле. Переменные: {{projectName}}, {{clientName}}…"
      />
    </div>
  );
}

export function TextCpBlockEditor({
  blocks,
  onChange,
  showHeaderActions = true,
}: TextCpBlockEditorProps) {
  const sorted = normalizeTextCpBlockOrders(blocks);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const commit = (next: TextCpStructureBlock[]) => {
    onChange(normalizeTextCpBlockOrders(next));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sorted.findIndex((block) => block.id === active.id);
    const newIndex = sorted.findIndex((block) => block.id === over.id);
    commit(arrayMove(sorted, oldIndex, newIndex));
  };

  const addBlock = () => {
    commit([...sorted, createEmptyTextCpBlock(sorted.length)]);
  };

  if (sorted.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-custom)] bg-[var(--base-blue)]/50 px-6 py-10 text-center">
        <p className="text-sm font-medium text-[var(--text-primary)]">Текстовых блоков пока нет</p>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Создайте один блок и напишите всё в нём — или несколько блоков, если удобнее делить текст по смыслу
        </p>
        <Button type="button" size="sm" className="mt-5" onClick={addBlock}>
          <Plus className="size-4" />
          Добавить текстовый блок
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {showHeaderActions ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" onClick={addBlock}>
            <Plus className="size-4" />
            Добавить текстовый блок
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-[var(--text-secondary)]"
            onClick={() => commit([])}
          >
            <Trash className="size-4" />
            Удалить все
          </Button>
        </div>
      ) : null}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={sorted.map((block) => block.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {sorted.map((block, index) => (
              <SortableTextCpBlock
                key={block.id}
                block={block}
                index={index}
                onUpdate={(next) => commit(sorted.map((item) => (item.id === block.id ? next : item)))}
                onRemove={() => commit(sorted.filter((item) => item.id !== block.id))}
                canRemove={sorted.length > 1}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <button
        type="button"
        onClick={addBlock}
        className={cn(
          "flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-custom)] px-4 py-3 text-sm font-medium text-[var(--accent-blue)] transition-colors hover:border-[var(--accent-blue)] hover:bg-[var(--accent-light)]"
        )}
      >
        <Plus className="size-4" />
        Добавить текстовый блок
      </button>
    </div>
  );
}
