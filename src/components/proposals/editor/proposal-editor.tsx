"use client";

import { useState } from "react";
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
import { toast } from "sonner";
import type { Proposal, ProposalBlock } from "@/types";
import { useProposalsStore } from "@/stores/proposals-store";
import { BlockRenderer } from "@/components/proposals/blocks/block-renderer";
import { getProposalTotalDays } from "@/lib/proposals/stage-pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { PROPOSAL_STATUS_LABELS } from "@/types";
import { formatCurrency } from "@/lib/format";
import {
  DotsSixVertical,
  Eye,
  EyeSlash,
  Sparkle,
  TextAa,
  ArrowsOut,
  ArrowsIn,
  MagicWand,
  FloppyDisk,
} from "@phosphor-icons/react";

interface ProposalEditorProps {
  proposal: Proposal;
}

function SortableBlockItem({
  block,
  isSelected,
  onSelect,
  onToggleVisible,
}: {
  block: ProposalBlock;
  isSelected: boolean;
  onSelect: () => void;
  onToggleVisible: () => void;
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
      className={`app-item flex items-center gap-2 px-2 py-2 text-sm ${
        isSelected
          ? "border-[var(--accent-blue)] bg-[var(--accent-light)]"
          : ""
      } ${!block.visible ? "opacity-50" : ""}`}
    >
      <button
        type="button"
        className="cursor-grab touch-none text-[var(--text-secondary)]"
        {...attributes}
        {...listeners}
      >
        <DotsSixVertical className="size-4" />
      </button>
      <button type="button" className="flex-1 truncate text-left" onClick={onSelect}>
        <span className="font-medium text-[var(--text-primary)]">{block.title}</span>
        <span className="ml-2 text-xs text-[var(--text-secondary)]">{block.type}</span>
      </button>
      <button type="button" onClick={onToggleVisible} className="text-[var(--text-secondary)]">
        {block.visible ? <Eye className="size-4" /> : <EyeSlash className="size-4" />}
      </button>
    </div>
  );
}

const AI_ACTIONS = [
  { id: "rewrite", label: "Переписать", icon: MagicWand },
  { id: "shorter", label: "Сократить", icon: ArrowsIn },
  { id: "longer", label: "Расширить", icon: ArrowsOut },
  { id: "tone", label: "Изменить тон", icon: TextAa },
] as const;

export function ProposalEditor({ proposal: initialProposal }: ProposalEditorProps) {
  const updateBlocks = useProposalsStore((s) => s.updateBlocks);
  const updateProposal = useProposalsStore((s) => s.updateProposal);
  const getProposal = useProposalsStore((s) => s.getProposal);

  const proposal = getProposal(initialProposal.id) ?? initialProposal;
  const [blocks, setBlocks] = useState<ProposalBlock[]>(
    [...proposal.blocks].sort((a, b) => a.order - b.order)
  );
  const [selectedId, setSelectedId] = useState<string | null>(blocks[0]?.id ?? null);

  const selectedBlock = blocks.find((b) => b.id === selectedId);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);
    const reordered = arrayMove(blocks, oldIndex, newIndex).map((b, i) => ({ ...b, order: i }));
    setBlocks(reordered);
    updateBlocks(proposal.id, reordered);
  };

  const updateBlock = (id: string, data: Partial<ProposalBlock>) => {
    const updated = blocks.map((b) => (b.id === id ? { ...b, ...data } : b));
    setBlocks(updated);
    updateBlocks(proposal.id, updated);
  };

  const updateBlockContent = (key: string, value: unknown) => {
    if (!selectedBlock) return;
    updateBlock(selectedBlock.id, {
      content: { ...selectedBlock.content, [key]: value },
      reviewStatus: "manually_edited",
    });
  };

  const handleAIAction = (actionId: string) => {
    toast.info(`AI: ${AI_ACTIONS.find((a) => a.id === actionId)?.label ?? actionId} — запрос отправлен`);
  };

  const handleSave = () => {
    updateProposal(proposal.id, { blocks });
    toast.success("Изменения сохранены");
  };

  return (
    <div className="flex h-[calc(100vh-10rem)] gap-4">
      {/* Left: structure */}
      <aside className="app-panel flex w-56 shrink-0 flex-col">
        <div className="app-panel-header">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Структура</h3>
          <p className="text-xs text-[var(--text-secondary)]">{blocks.length} разделов</p>
        </div>
        <ScrollArea className="flex-1 p-3">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-1.5">
                {blocks.map((block) => (
                  <SortableBlockItem
                    key={block.id}
                    block={block}
                    isSelected={selectedId === block.id}
                    onSelect={() => setSelectedId(block.id)}
                    onToggleVisible={() => updateBlock(block.id, { visible: !block.visible })}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </ScrollArea>
      </aside>

      {/* Center: preview */}
      <main className="app-panel min-w-0 flex-1 overflow-y-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">{proposal.title}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{proposal.clientName}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{PROPOSAL_STATUS_LABELS[proposal.status]}</Badge>
            <Button variant="outline" onClick={handleSave}>
              <FloppyDisk className="size-4" />
              Сохранить
            </Button>
          </div>
        </div>
        <Separator className="mb-6" />
        <div className="mx-auto max-w-2xl space-y-8">
          {blocks
            .filter((b) => b.visible)
            .map((block) => (
              <div
                key={block.id}
                className={`rounded-[var(--radius-control)] transition-all ${
                  selectedId === block.id ? "ring-2 ring-[var(--accent-blue)]/30" : ""
                }`}
                onClick={() => setSelectedId(block.id)}
              >
                <BlockRenderer
                  block={block}
                  stages={proposal.stages}
                  totalCost={proposal.totalCost}
                  totalDays={getProposalTotalDays(proposal)}
                />
              </div>
            ))}
        </div>
      </main>

      {/* Right: settings */}
      <aside className="app-panel flex w-72 shrink-0 flex-col">
        <div className="app-panel-header">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Настройки блока</h3>
        </div>
        <ScrollArea className="flex-1 p-4">
          {selectedBlock ? (
            <div className="space-y-4">
              <div>
                <Label className="text-xs">Заголовок</Label>
                <Input
                  value={selectedBlock.title}
                  onChange={(e) => updateBlock(selectedBlock.id, { title: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="text-xs">Видимость</Label>
                <Switch
                  checked={selectedBlock.visible}
                  onCheckedChange={(v) => updateBlock(selectedBlock.id, { visible: v })}
                />
              </div>

              {(selectedBlock.type === "text" || selectedBlock.type === "result") && (
                <div>
                  <Label className="text-xs">Текст</Label>
                  <Textarea
                    value={(selectedBlock.content.text as string) ?? ""}
                    onChange={(e) => updateBlockContent("text", e.target.value)}
                    className="mt-1"
                    rows={6}
                  />
                </div>
              )}

              {selectedBlock.type === "cover" && (
                <>
                  <div>
                    <Label className="text-xs">Название проекта</Label>
                    <Input
                      value={(selectedBlock.content.projectTitle as string) ?? ""}
                      onChange={(e) => updateBlockContent("projectTitle", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Клиент</Label>
                    <Input
                      value={(selectedBlock.content.clientName as string) ?? ""}
                      onChange={(e) => updateBlockContent("clientName", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </>
              )}

              <Separator />

              <div>
                <p className="mb-2 flex items-center gap-1 text-xs font-medium text-[var(--text-primary)]">
                  <Sparkle className="size-3.5 text-[var(--accent-blue)]" />
                  AI-действия
                </p>
                <div className="grid gap-2">
                  {AI_ACTIONS.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Button
                        key={action.id}
                        variant="outline"
                        size="sm"
                        className="justify-start"
                        onClick={() => handleAIAction(action.id)}
                      >
                        <Icon className="size-4" />
                        {action.label}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">Выберите блок для редактирования</p>
          )}
        </ScrollArea>

        <div className="border-t border-[var(--border-custom)] p-4 text-xs text-[var(--text-secondary)]">
          <p>Итого: {formatCurrency(proposal.totalCost)}</p>
          <p>Срок: {getProposalTotalDays(proposal)} раб. дн.</p>
        </div>
      </aside>
    </div>
  );
}
