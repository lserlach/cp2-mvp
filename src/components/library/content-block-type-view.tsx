"use client";

import { useEffect, useState } from "react";
import { DotsThree, PencilSimple, Plus, SquaresFour, Stack, Trash } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { BlockType, ContentBlock, ContentCard } from "@/types";
import { useLibraryStore } from "@/stores/library-store";
import { getContentBlockSectionTitle, createEmptyContentBlockVariant } from "@/lib/library/content-block-sections";
import {
  createEmptyContentCard,
  getCombosUsingCard,
  getContentCardDisplayDescription,
  getContentCardDisplayTitle,
  getContentCardsForType,
  getLibraryVariantLabels,
  getVariantBadgeLabel,
  isCardComboBlockType,
  isCardLibraryBlockType,
  isCardsOnlyLibraryBlockType,
} from "@/lib/library/content-combo";
import { ContentBlockVariantEditor } from "@/components/library/content-block-variant-editor";
import { ContentCardForm } from "@/components/library/content-card-form";
import { ContentComboCardPicker } from "@/components/library/content-combo-card-picker";
import { COMBO_FIELD_HINTS } from "@/lib/library/form-field-hints";
import {
  comboDialogBodyClass,
  comboDialogClass,
  comboDialogLeftClass,
  comboDialogRightClass,
} from "@/components/library/combo-dialog-layout";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface ContentBlockTypeViewProps {
  type: BlockType;
}

type LibraryTab = "cards" | "combos";

const libraryTabsListClass =
  "h-11 !h-11 w-fit gap-1 rounded-full bg-[var(--base-blue)] p-1 group-data-horizontal/tabs:!h-11";
const libraryTabsTriggerClass =
  "group/tabs-trigger inline-flex h-full !flex-none shrink-0 items-center gap-2 rounded-full px-4 py-0 text-sm font-medium text-[var(--text-secondary)] data-active:!bg-[image:var(--gradient-button)] data-active:!text-primary-foreground data-active:shadow-[var(--shadow-button)] data-active:[&_svg]:text-primary-foreground";
const libraryToolbarClass = "flex min-h-11 flex-wrap items-center justify-between gap-4";
const libraryActionButtonClass = "h-11 shrink-0 bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]";
const fieldClass = "space-y-2";
const formClass = "space-y-5";

function EntityActions({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}>
        <DotsThree size={18} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>
          <PencilSimple size={14} className="mr-2" />
          Редактировать
        </DropdownMenuItem>
        <DropdownMenuItem className="text-[var(--error)]" onClick={onDelete}>
          <Trash size={14} className="mr-2" />
          Удалить
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function VariantCard({
  variant,
  badgeLabel,
  onEdit,
  onDelete,
}: {
  variant: ContentBlock;
  badgeLabel?: string | null;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="app-item app-item-elevated overflow-hidden">
      <div className="flex items-start gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-[var(--text-primary)]">{variant.name}</p>
          {variant.description ? (
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{variant.description}</p>
          ) : null}
        </div>
        {badgeLabel ? (
          <span className="shrink-0 rounded-full bg-[var(--base-blue)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
            {badgeLabel}
          </span>
        ) : null}
        <div className="shrink-0">
          <EntityActions onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>
    </div>
  );
}

function VariantsGrid({
  variants,
  sectionTitle,
  labels,
  contentCards,
  onEdit,
  onDelete,
}: {
  variants: ContentBlock[];
  sectionTitle: string;
  labels: ReturnType<typeof getLibraryVariantLabels>;
  contentCards: ContentCard[];
  onEdit: (variant: ContentBlock) => void;
  onDelete: (variant: ContentBlock) => void;
}) {
  if (variants.length === 0) {
    return (
      <p className="rounded-[var(--radius-control)] bg-[var(--base-blue)] px-4 py-8 text-sm text-[var(--text-secondary)]">
        {labels.emptyMessage(sectionTitle)}
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {variants.map((variant) => (
        <VariantCard
          key={variant.id}
          variant={variant}
          badgeLabel={getVariantBadgeLabel(variant, contentCards)}
          onEdit={() => onEdit(variant)}
          onDelete={() => onDelete(variant)}
        />
      ))}
    </div>
  );
}

export function ContentBlockTypeView({ type }: ContentBlockTypeViewProps) {
  const store = useLibraryStore();
  const sectionTitle = getContentBlockSectionTitle(type);
  const labels = getLibraryVariantLabels(type);
  const hasCardLibrary = isCardLibraryBlockType(type);
  const isCardsOnlyLibrary = isCardsOnlyLibraryBlockType(type);
  const cards = getContentCardsForType(store.contentCards, type);
  const variants = store.contentBlocks.filter((block) => block.type === type);
  const settingsVariant = isCardsOnlyLibrary
    ? (variants.find((block) => !block.cardIds?.length) ?? variants[0] ?? null)
    : null;

  const [cardDialogOpen, setCardDialogOpen] = useState(false);
  const [comboDialogOpen, setComboDialogOpen] = useState(false);
  const [editCardId, setEditCardId] = useState<string | null>(null);
  const [editComboId, setEditComboId] = useState<string | null>(null);
  const [deleteCardTarget, setDeleteCardTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleteComboTarget, setDeleteComboTarget] = useState<{ id: string; name: string } | null>(null);
  const [cardForm, setCardForm] = useState<Omit<ContentCard, "id">>(createEmptyContentCard(type));
  const [comboForm, setComboForm] = useState<Omit<ContentBlock, "id">>(createEmptyContentBlockVariant(type));
  const [activeTab, setActiveTab] = useState<LibraryTab>("cards");
  const [settingsForm, setSettingsForm] = useState<Record<string, unknown>>(
    settingsVariant?.defaultContent ?? createEmptyContentBlockVariant(type).defaultContent
  );

  useEffect(() => {
    if (!isCardsOnlyLibrary) return;
    setSettingsForm(
      settingsVariant?.defaultContent ?? createEmptyContentBlockVariant(type).defaultContent
    );
  }, [isCardsOnlyLibrary, settingsVariant, type]);

  const openCreateCard = () => {
    setEditCardId(null);
    setCardForm(createEmptyContentCard(type));
    setCardDialogOpen(true);
  };

  const openEditCard = (card: ContentCard) => {
    setEditCardId(card.id);
    setCardForm({
      type: card.type,
      name: card.name,
      description: card.description,
      payload: { ...card.payload },
    });
    setCardDialogOpen(true);
  };

  const openCreateCombo = () => {
    setEditComboId(null);
    setComboForm(createEmptyContentBlockVariant(type));
    setComboDialogOpen(true);
  };

  const openEditCombo = (combo: ContentBlock) => {
    setEditComboId(combo.id);
    setComboForm({
      name: combo.name,
      type: combo.type,
      description: combo.description,
      cardIds: combo.cardIds ? [...combo.cardIds] : [],
      defaultContent: { ...combo.defaultContent },
    });
    setComboDialogOpen(true);
  };

  const handleSaveCard = () => {
    if (editCardId) store.updateContentCard(editCardId, cardForm);
    else store.addContentCard(cardForm);
    setCardDialogOpen(false);
    setEditCardId(null);
    toast.success(editCardId ? "Карточка обновлена" : "Карточка добавлена");
  };

  const handleSaveCombo = () => {
    if (editComboId) store.updateContentBlock(editComboId, comboForm);
    else store.addContentBlock(comboForm);
    setComboDialogOpen(false);
    setEditComboId(null);
    toast.success(editComboId ? labels.savedUpdate : labels.savedCreate);
  };

  const handleDeleteCard = () => {
    if (!deleteCardTarget) return;
    store.deleteContentCard(deleteCardTarget.id);
    setDeleteCardTarget(null);
    toast.success("Карточка удалена");
  };

  const handleDeleteCombo = () => {
    if (!deleteComboTarget) return;
    store.deleteContentBlock(deleteComboTarget.id);
    setDeleteComboTarget(null);
    toast.success(labels.savedDelete);
  };

  const cardDeleteDescription = deleteCardTarget
    ? (() => {
        const usedIn = getCombosUsingCard(deleteCardTarget.id, variants);
        if (usedIn.length === 0) {
          return "Карточка будет удалена из библиотеки без возможности восстановления.";
        }
        return `Карточка будет удалена и убрана из комбо: ${usedIn.map((combo) => combo.name).join(", ")}.`;
      })()
    : "";

  const cardsTable = (
    <div className="app-panel overflow-hidden">
      {cards.length === 0 ? (
        <p className="px-4 py-8 text-sm text-[var(--text-secondary)]">
          Нет карточек. Создайте первую карточку для раздела «{sectionTitle}».
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Название карточки</TableHead>
              <TableHead>Описание</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {cards.map((card) => (
              <TableRow key={card.id}>
                <TableCell className="font-medium">{getContentCardDisplayTitle(card)}</TableCell>
                <TableCell className="max-w-[420px] truncate text-sm text-[var(--text-secondary)]">
                  {getContentCardDisplayDescription(card)}
                </TableCell>
                <TableCell>
                  <EntityActions
                    onEdit={() => openEditCard(card)}
                    onDelete={() =>
                      setDeleteCardTarget({
                        id: card.id,
                        name: getContentCardDisplayTitle(card),
                      })
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );

  const variantsGrid = (
    <VariantsGrid
      variants={variants}
      sectionTitle={sectionTitle}
      labels={labels}
      contentCards={store.contentCards}
      onEdit={openEditCombo}
      onDelete={(variant) => setDeleteComboTarget({ id: variant.id, name: variant.name })}
    />
  );

  const variantDialogClass = cn(
    "max-h-[90vh] gap-6 overflow-y-auto p-6",
    type === "text" ? "sm:max-w-3xl" : "sm:max-w-xl"
  );

  const handleSaveSettings = (defaultContent: Record<string, unknown>) => {
    if (!settingsVariant) {
      store.addContentBlock({
        ...createEmptyContentBlockVariant(type),
        defaultContent,
      });
    } else {
      store.updateContentBlock(settingsVariant.id, {
        ...settingsVariant,
        defaultContent,
      });
    }
    toast.success("Настройки сохранены");
  };

  const cardsOnlyHint =
    type === "special-offer"
      ? "Карточки подарков для публичного КП. В мастере выбирается один подарок для показа клиенту."
      : "Отдельные элементы контента для этого раздела";

  const cardsLibrary = hasCardLibrary ? (
    isCardsOnlyLibrary ? (
      <div className="space-y-6">
        <div className="space-y-3">
          <div className={libraryToolbarClass}>
            <p className="text-sm text-[var(--text-secondary)]">{cardsOnlyHint}</p>
            <Button className={libraryActionButtonClass} onClick={openCreateCard}>
              <Plus size={16} className="mr-1.5" />
              Добавить карточку
            </Button>
          </div>
          {cardsTable}
        </div>

        <div className="space-y-3">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Условия предложения</h3>
          <p className="text-sm text-[var(--text-secondary)]">
            Срок подписания и текст над списком подарков на публичной странице
          </p>
          <div className="app-panel p-4 md:p-6">
            <ContentBlockVariantEditor
              type={type}
              defaultContent={settingsForm}
              onChange={setSettingsForm}
            />
            <div className="mt-4 flex justify-end">
              <Button
                className="bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]"
                onClick={() => handleSaveSettings(settingsForm)}
              >
                Сохранить условия
              </Button>
            </div>
          </div>
        </div>
      </div>
    ) : (
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as LibraryTab)} className="gap-4">
        <div className={libraryToolbarClass}>
          <TabsList className={libraryTabsListClass}>
            <TabsTrigger value="cards" className={libraryTabsTriggerClass}>
              <SquaresFour size={18} weight="duotone" className="shrink-0" />
              <span>Карточки</span>
            </TabsTrigger>
            <TabsTrigger value="combos" className={libraryTabsTriggerClass}>
              <Stack size={18} weight="duotone" className="shrink-0" />
              <span>Комбо</span>
            </TabsTrigger>
          </TabsList>
          {activeTab === "cards" ? (
            <Button className={libraryActionButtonClass} onClick={openCreateCard}>
              <Plus size={16} className="mr-1.5" />
              Добавить карточку
            </Button>
          ) : (
            <Button className={libraryActionButtonClass} onClick={openCreateCombo}>
              <Plus size={16} className="mr-1.5" />
              {labels.add}
            </Button>
          )}
        </div>

        <TabsContent value="cards" className="space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">
            Отдельные элементы контента, из которых собираются комбо
          </p>
          {cardsTable}
        </TabsContent>

        <TabsContent value="combos" className="space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">{labels.sectionHint}</p>
          {variantsGrid}
        </TabsContent>
      </Tabs>
    )
  ) : (
    <div className="space-y-4">
      <div className={libraryToolbarClass}>
        <p className="text-sm text-[var(--text-secondary)]">{labels.listHint}</p>
        <Button className={libraryActionButtonClass} onClick={openCreateCombo}>
          <Plus size={16} className="mr-1.5" />
          {labels.add}
        </Button>
      </div>
      {variantsGrid}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">{sectionTitle}</h2>
      </div>

      {cardsLibrary}

      <Dialog open={cardDialogOpen} onOpenChange={setCardDialogOpen}>
        <DialogContent className="max-h-[90vh] gap-6 overflow-y-auto p-6 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editCardId ? "Редактирование карточки" : "Создание карточки"}</DialogTitle>
          </DialogHeader>
          <div className={formClass}>
            <ContentCardForm type={type} card={cardForm} onChange={setCardForm} fieldClassName={fieldClass} />
          </div>
          <DialogFooter className="-mx-6 -mb-6 p-6">
            <Button variant="outline" onClick={() => setCardDialogOpen(false)}>
              Отмена
            </Button>
            <Button className="bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]" onClick={handleSaveCard}>
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={comboDialogOpen} onOpenChange={setComboDialogOpen}>
        <DialogContent className={comboDialogClass}>
          <DialogHeader className="shrink-0 px-6 pt-6">
            <DialogTitle>{editComboId ? labels.editTitle : labels.createTitle}</DialogTitle>
          </DialogHeader>
          <div className={hasCardLibrary ? comboDialogBodyClass : "min-h-0 flex-1 overflow-y-auto px-6 py-6"}>
            {hasCardLibrary ? (
              <>
                <div className={comboDialogLeftClass}>
                  <div className={cn(formClass, "flex min-h-full flex-col")}>
                    <FormField label={labels.nameLabel} hint={COMBO_FIELD_HINTS.name}>
                      <Input
                        placeholder="Стандартный"
                        value={comboForm.name}
                        onChange={(e) => setComboForm({ ...comboForm, name: e.target.value })}
                      />
                    </FormField>
                    <FormField label="Описание" hint={COMBO_FIELD_HINTS.description}>
                      <Textarea
                        placeholder="Когда использовать этот набор карточек"
                        value={comboForm.description}
                        onChange={(e) => setComboForm({ ...comboForm, description: e.target.value })}
                      />
                    </FormField>
                    <ContentComboCardPicker
                      cards={cards}
                      selectedIds={comboForm.cardIds ?? []}
                      onChange={(cardIds) => setComboForm({ ...comboForm, cardIds })}
                      part="selection"
                      className="min-h-0 flex-1"
                    />
                  </div>
                </div>
                <div className={comboDialogRightClass}>
                  <ContentComboCardPicker
                    cards={cards}
                    selectedIds={comboForm.cardIds ?? []}
                    onChange={(cardIds) => setComboForm({ ...comboForm, cardIds })}
                    part="order"
                    className="min-h-0 flex-1"
                  />
                </div>
              </>
            ) : (
              <div className={formClass}>
                <FormField label={labels.nameLabel} hint={COMBO_FIELD_HINTS.name}>
                  <Input
                    placeholder="Стандартный"
                    value={comboForm.name}
                    onChange={(e) => setComboForm({ ...comboForm, name: e.target.value })}
                  />
                </FormField>
                <FormField label="Описание" hint={COMBO_FIELD_HINTS.description}>
                  <Textarea
                    placeholder="Когда использовать этот набор карточек"
                    value={comboForm.description}
                    onChange={(e) => setComboForm({ ...comboForm, description: e.target.value })}
                  />
                </FormField>
                <ContentBlockVariantEditor
                  type={type}
                  defaultContent={comboForm.defaultContent}
                  onChange={(defaultContent) => setComboForm({ ...comboForm, type, defaultContent })}
                  fieldClassName={fieldClass}
                />
              </div>
            )}
          </div>
          <DialogFooter className="shrink-0 border-t px-6 py-4">
            <Button variant="outline" onClick={() => setComboDialogOpen(false)}>
              Отмена
            </Button>
            <Button className="bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]" onClick={handleSaveCombo}>
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteCardTarget} onOpenChange={(open) => !open && setDeleteCardTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить «{deleteCardTarget?.name}»?</AlertDialogTitle>
            <AlertDialogDescription>{cardDeleteDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCard}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteComboTarget} onOpenChange={(open) => !open && setDeleteComboTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить «{deleteComboTarget?.name}»?</AlertDialogTitle>
            <AlertDialogDescription>{labels.deleteDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCombo}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
