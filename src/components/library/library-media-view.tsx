"use client";

import { useState } from "react";
import { DotsThree, PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import { toast } from "sonner";
import { useLibraryStore } from "@/stores/library-store";
import { getMediaAssetDisplayName } from "@/lib/library/media-assets";
import { MEDIA_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { MediaAssetUpload } from "@/components/library/media-asset-upload";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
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
import { cn } from "@/lib/utils";

const libraryToolbarClass = "flex min-h-11 flex-wrap items-center justify-between gap-4";
const libraryActionButtonClass = "h-11 shrink-0 bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]";

export function LibraryMediaView() {
  const mediaAssets = useLibraryStore((state) => state.mediaAssets);
  const addMediaAsset = useLibraryStore((state) => state.addMediaAsset);
  const updateMediaAsset = useLibraryStore((state) => state.updateMediaAsset);
  const deleteMediaAsset = useLibraryStore((state) => state.deleteMediaAsset);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [form, setForm] = useState({ name: "", src: "" });

  const openCreate = () => {
    setEditId(null);
    setForm({ name: "", src: "" });
    setDialogOpen(true);
  };

  const openEdit = (id: string) => {
    const asset = mediaAssets.find((item) => item.id === id);
    if (!asset) return;
    setEditId(id);
    setForm({ name: asset.name, src: asset.src });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.src.trim()) {
      toast.error("Загрузите изображение");
      return;
    }

    const name = form.name.trim() || "Изображение";
    if (editId) {
      updateMediaAsset(editId, { name, src: form.src });
      toast.success("Изображение обновлено");
    } else {
      addMediaAsset({ name, src: form.src });
      toast.success("Изображение добавлено");
    }

    setDialogOpen(false);
    setEditId(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMediaAsset(deleteTarget.id);
    setDeleteTarget(null);
    toast.success("Изображение удалено");
  };

  return (
    <div className="space-y-6">
      <div className={libraryToolbarClass}>
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Иконки и изображения</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Общая база загруженных файлов для контент-блоков, кейсов и сотрудников
          </p>
        </div>
        <Button className={libraryActionButtonClass} onClick={openCreate}>
          <Plus size={18} weight="bold" className="mr-1.5" />
          Добавить
        </Button>
      </div>

      {mediaAssets.length === 0 ? (
        <div className="app-panel px-6 py-10 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            Пока нет загруженных изображений. Добавьте первое или загрузите иконку в карточке «Почему MakeDifference».
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {mediaAssets.map((asset) => (
            <div key={asset.id} className="app-item app-item-elevated overflow-hidden">
              <div className="flex aspect-[4/3] items-center justify-center border-b border-[var(--border-custom)] bg-[var(--base-blue)] p-4">
                <img
                  src={asset.src}
                  alt={getMediaAssetDisplayName(asset)}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="flex items-start gap-2 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-[var(--text-primary)]">
                    {getMediaAssetDisplayName(asset)}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {new Date(asset.createdAt).toLocaleDateString("ru-RU")}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}>
                    <DotsThree size={18} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openEdit(asset.id)}>
                      <PencilSimple size={14} className="mr-2" />
                      Редактировать
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-[var(--error)]"
                      onClick={() => setDeleteTarget({ id: asset.id, name: getMediaAssetDisplayName(asset) })}
                    >
                      <Trash size={14} className="mr-2" />
                      Удалить
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] gap-6 overflow-y-auto p-6 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editId ? "Редактирование изображения" : "Новое изображение"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            <FormField label="Название" hint={MEDIA_FIELD_HINTS.name}>
              <Input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Иконка команды"
              />
            </FormField>

            <MediaAssetUpload
              label="Файл"
              hint={MEDIA_FIELD_HINTS.file}
              value={form.src}
              onChange={(src) => setForm({ ...form, src: src ?? "" })}
              onUploaded={({ fileName }) => {
                if (!form.name.trim()) {
                  setForm((current) => ({ ...current, name: fileName }));
                }
              }}
            />
          </div>

          <DialogFooter className="-mx-6 -mb-6 p-6">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Отмена
            </Button>
            <Button className="bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]" onClick={handleSave}>
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить «{deleteTarget?.name}»?</AlertDialogTitle>
            <AlertDialogDescription>
              Изображение будет удалено из библиотеки. Ссылки в уже сохранённых карточках могут перестать работать.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
