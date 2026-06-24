"use client";

import { useState } from "react";
import { DotsThree, PencilSimple, Plus, SquaresFour, Stack, Trash } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { CaseStudy, ContentBlock } from "@/types";
import { useLibraryStore } from "@/stores/library-store";
import {
  createEmptyCaseCombo,
  getCaseComboBadgeLabel,
  getCaseComboLabels,
  getCaseCombos,
  getCaseDisplayDescription,
  getCaseDisplayTitle,
  getCombosUsingCase,
} from "@/lib/library/case-combo";
import { COMBO_FIELD_HINTS, CASE_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { CasePhotoUpload } from "@/components/library/case-photo-upload";
import { CaseComboPicker } from "@/components/library/case-combo-picker";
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

type LibraryTab = "cards" | "combos";

const libraryTabsListClass =
  "h-11 !h-11 w-fit gap-1 rounded-full bg-[var(--base-blue)] p-1 group-data-horizontal/tabs:!h-11";
const libraryTabsTriggerClass =
  "group/tabs-trigger inline-flex h-full !flex-none shrink-0 items-center gap-2 rounded-full px-4 py-0 text-sm font-medium text-[var(--text-secondary)] data-active:!bg-[image:var(--gradient-button)] data-active:!text-primary-foreground data-active:shadow-[var(--shadow-button)] data-active:[&_svg]:text-primary-foreground";
const libraryToolbarClass = "flex min-h-11 flex-wrap items-center justify-between gap-4";
const libraryActionButtonClass = "h-11 shrink-0 bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]";
const fieldClass = "space-y-2";
const formClass = "space-y-5";

function EntityActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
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

function CaseComboCard({
  combo,
  onEdit,
  onDelete,
}: {
  combo: ContentBlock;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="app-item app-item-elevated overflow-hidden">
      <div className="flex items-start gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-[var(--text-primary)]">{combo.name}</p>
          {combo.description ? (
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{combo.description}</p>
          ) : null}
        </div>
        <span className="shrink-0 rounded-full bg-[var(--base-blue)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
          {getCaseComboBadgeLabel(combo)}
        </span>
        <div className="shrink-0">
          <EntityActions onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>
    </div>
  );
}

function CaseThumbnail({ caseItem }: { caseItem: CaseStudy }) {
  return (
    <div className="flex h-10 w-14 items-center justify-center overflow-hidden rounded-md border border-[var(--border-custom)] bg-[var(--base-blue)]">
      {caseItem.image ? (
        <img src={caseItem.image} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="text-[10px] text-[var(--text-secondary)]">—</span>
      )}
    </div>
  );
}

export function LibraryCasesView() {
  const store = useLibraryStore();
  const labels = getCaseComboLabels();
  const caseCombos = getCaseCombos(store.contentBlocks);

  const [activeTab, setActiveTab] = useState<LibraryTab>("cards");
  const [cardDialogOpen, setCardDialogOpen] = useState(false);
  const [comboDialogOpen, setComboDialogOpen] = useState(false);
  const [editCardId, setEditCardId] = useState<string | null>(null);
  const [editComboId, setEditComboId] = useState<string | null>(null);
  const [deleteCardTarget, setDeleteCardTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleteComboTarget, setDeleteComboTarget] = useState<{ id: string; name: string } | null>(null);
  const [caseForm, setCaseForm] = useState<Omit<CaseStudy, "id" | "industry">>({
    title: "",
    description: "",
    type: "design_development",
    url: "",
    tags: [],
    image: "",
    awardRank: "",
    awardSubtitle: "",
  });
  const [comboForm, setComboForm] = useState<Omit<ContentBlock, "id">>(createEmptyCaseCombo());

  const splitList = (value: string) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  const openCreateCard = () => {
    setEditCardId(null);
    setCaseForm({
      title: "",
      description: "",
      type: "design_development",
      url: "",
      tags: [],
      image: "",
      awardRank: "",
      awardSubtitle: "",
    });
    setCardDialogOpen(true);
  };

  const openEditCard = (caseItem: CaseStudy) => {
    setEditCardId(caseItem.id);
    setCaseForm({
      title: caseItem.title,
      description: caseItem.description,
      type: caseItem.type,
      url: caseItem.url,
      tags: caseItem.tags,
      image: caseItem.image ?? "",
      awardRank: caseItem.awardRank ?? "",
      awardSubtitle: caseItem.awardSubtitle ?? "",
    });
    setCardDialogOpen(true);
  };

  const openCreateCombo = () => {
    setEditComboId(null);
    setComboForm(createEmptyCaseCombo());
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
    if (editCardId) store.updateCase(editCardId, caseForm);
    else store.addCase(caseForm);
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
    store.deleteCase(deleteCardTarget.id);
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
        const usedIn = getCombosUsingCase(deleteCardTarget.id, store.contentBlocks);
        if (usedIn.length === 0) {
          return "Карточка будет удалена из библиотеки без возможности восстановления.";
        }
        return `Карточка будет удалена и убрана из комбо: ${usedIn.map((combo) => combo.name).join(", ")}.`;
      })()
    : "";

  const cardsTable = (
    <div className="app-panel overflow-hidden">
      {store.cases.length === 0 ? (
        <p className="px-4 py-8 text-sm text-[var(--text-secondary)]">
          Нет карточек. Создайте первую карточку для раздела «Кейсы».
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Фото</TableHead>
              <TableHead>Название</TableHead>
              <TableHead>Описание</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {store.cases.map((caseItem) => (
              <TableRow key={caseItem.id}>
                <TableCell>
                  <CaseThumbnail caseItem={caseItem} />
                </TableCell>
                <TableCell className="font-medium">{getCaseDisplayTitle(caseItem)}</TableCell>
                <TableCell className="max-w-[320px] truncate text-sm text-[var(--text-secondary)]">
                  {getCaseDisplayDescription(caseItem)}
                </TableCell>
                <TableCell>
                  <EntityActions
                    onEdit={() => openEditCard(caseItem)}
                    onDelete={() =>
                      setDeleteCardTarget({ id: caseItem.id, name: getCaseDisplayTitle(caseItem) })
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

  const combosGrid =
    caseCombos.length === 0 ? (
      <p className="rounded-[var(--radius-control)] bg-[var(--base-blue)] px-4 py-8 text-sm text-[var(--text-secondary)]">
        {labels.emptyMessage("Кейсы")}
      </p>
    ) : (
      <div className="grid gap-3 sm:grid-cols-2">
        {caseCombos.map((combo) => (
          <CaseComboCard
            key={combo.id}
            combo={combo}
            onEdit={() => openEditCombo(combo)}
            onDelete={() => setDeleteComboTarget({ id: combo.id, name: combo.name })}
          />
        ))}
      </div>
    );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Кейсы</h2>
      </div>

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
            Отдельные карточки кейсов, из которых собираются комбо
          </p>
          {cardsTable}
        </TabsContent>

        <TabsContent value="combos" className="space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">
            Готовые подборки кейсов для раздела «Кейсы» в КП
          </p>
          {combosGrid}
        </TabsContent>
      </Tabs>

      <Dialog open={cardDialogOpen} onOpenChange={setCardDialogOpen}>
        <DialogContent className="max-h-[90vh] gap-6 overflow-y-auto p-6 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editCardId ? "Редактирование карточки" : "Создание карточки"}</DialogTitle>
          </DialogHeader>
          <div className={formClass}>
            <FormField label="Название" hint={CASE_FIELD_HINTS.title}>
              <Input
                placeholder="Rumberg Marketplace"
                value={caseForm.title}
                onChange={(e) => setCaseForm({ ...caseForm, title: e.target.value })}
              />
            </FormField>
            <FormField label="Описание" hint={CASE_FIELD_HINTS.description}>
              <Textarea
                placeholder="Кратко о задаче и результате проекта"
                value={caseForm.description}
                onChange={(e) => setCaseForm({ ...caseForm, description: e.target.value })}
              />
            </FormField>
            <FormField label="URL" hint={CASE_FIELD_HINTS.url}>
              <Input
                placeholder="https://makediff.dev/cases/rumberg"
                value={caseForm.url}
                onChange={(e) => setCaseForm({ ...caseForm, url: e.target.value })}
              />
            </FormField>
            <CasePhotoUpload
              title={caseForm.title}
              value={caseForm.image}
              onChange={(image) => setCaseForm({ ...caseForm, image })}
              onUploaded={({ src, fileName }) =>
                store.addMediaAsset({ name: caseForm.title.trim() || fileName, src })
              }
            />
            <FormField label="Награда (необязательно)" hint="Бейдж на карточке кейса в КП — можно оставить пустым.">
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  value={caseForm.awardRank ?? ""}
                  onChange={(e) => setCaseForm({ ...caseForm, awardRank: e.target.value })}
                  placeholder="1 место"
                />
                <Input
                  value={caseForm.awardSubtitle ?? ""}
                  onChange={(e) => setCaseForm({ ...caseForm, awardSubtitle: e.target.value })}
                  placeholder="Workspace Digital Awards"
                />
              </div>
            </FormField>
            <FormField label="Теги (через запятую)" hint={CASE_FIELD_HINTS.tags}>
              <Input
                placeholder="fintech, mobile, b2b"
                value={caseForm.tags.join(", ")}
                onChange={(e) => setCaseForm({ ...caseForm, tags: splitList(e.target.value) })}
              />
            </FormField>
          </div>
          <DialogFooter>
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
          <div className={comboDialogBodyClass}>
            <div className={comboDialogLeftClass}>
              <div className={cn(formClass, "flex min-h-full flex-col")}>
                <FormField label={labels.nameLabel} hint={COMBO_FIELD_HINTS.name}>
                  <Input
                    placeholder="Витрина"
                    value={comboForm.name}
                    onChange={(e) => setComboForm({ ...comboForm, name: e.target.value })}
                  />
                </FormField>
                <FormField label="Описание" hint={COMBO_FIELD_HINTS.description}>
                  <Textarea
                    placeholder="Ключевые кейсы для публичного КП"
                    value={comboForm.description}
                    onChange={(e) => setComboForm({ ...comboForm, description: e.target.value })}
                  />
                </FormField>
                <CaseComboPicker
                  cases={store.cases}
                  selectedIds={comboForm.cardIds ?? []}
                  onChange={(cardIds) => setComboForm({ ...comboForm, cardIds })}
                  part="selection"
                  className="min-h-0 flex-1"
                />
              </div>
            </div>
            <div className={comboDialogRightClass}>
              <CaseComboPicker
                cases={store.cases}
                selectedIds={comboForm.cardIds ?? []}
                onChange={(cardIds) => setComboForm({ ...comboForm, cardIds })}
                part="order"
                className="min-h-0 flex-1"
              />
            </div>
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
            <AlertDialogDescription>
              Комбо будет удалено из библиотеки без возможности восстановления.
            </AlertDialogDescription>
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
