"use client";

import { useRef, useState } from "react";
import { Images, Upload } from "@phosphor-icons/react";
import { toast } from "sonner";
import { readImageAsDataUrl } from "@/lib/files/read-image-as-data-url";
import { useLibraryStore } from "@/stores/library-store";
import { getMediaAssetDisplayName } from "@/lib/library/media-assets";
import { MediaLibraryPickerDialog } from "@/components/library/media-library-picker-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { LibraryMediaAsset } from "@/types";

interface IncludedCardIconFieldProps {
  mediaId?: string;
  mediaSrc?: string;
  onMediaChange: (mediaId: string, mediaSrc: string) => void;
  onClear: () => void;
}

type IconSource = "upload" | "library";

export function IncludedCardIconField({
  mediaId,
  mediaSrc,
  onMediaChange,
  onClear,
}: IncludedCardIconFieldProps) {
  const addMediaAsset = useLibraryStore((state) => state.addMediaAsset);
  const mediaAssets = useLibraryStore((state) => state.mediaAssets);
  const inputRef = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<IconSource>(() =>
    mediaId || mediaSrc ? (mediaId ? "library" : "upload") : "upload"
  );
  const [libraryOpen, setLibraryOpen] = useState(false);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;

    try {
      const src = await readImageAsDataUrl(file);
      const asset = addMediaAsset({
        name: file.name.replace(/\.[^.]+$/, "") || "Иконка",
        src,
      });
      onMediaChange(asset.id, asset.src);
      setSource("upload");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не удалось загрузить иконку");
    }
  };

  const handleLibrarySelect = (asset: LibraryMediaAsset) => {
    onMediaChange(asset.id, asset.src);
    setSource("library");
  };

  const openLibrary = () => {
    setSource("library");
    setLibraryOpen(true);
  };

  const selectedAsset = mediaId ? mediaAssets.find((asset) => asset.id === mediaId) : undefined;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={source === "upload" ? "default" : "outline"}
          className={
            source === "upload" ? "bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]" : undefined
          }
          onClick={() => setSource("upload")}
        >
          <Upload size={14} className="mr-1.5" />
          Загрузить
        </Button>
        <Button
          type="button"
          size="sm"
          variant={source === "library" ? "default" : "outline"}
          className={
            source === "library" ? "bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]" : undefined
          }
          onClick={openLibrary}
        >
          <Images size={14} className="mr-1.5" />
          Из библиотеки
        </Button>
      </div>

      {source === "upload" ? (
        <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-[var(--base-blue)]/30 p-3">
          <div className="flex flex-wrap items-start gap-3">
            <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[var(--border-custom)] bg-white">
              {mediaSrc && source === "upload" ? (
                <img src={mediaSrc} alt="" className="max-h-full max-w-full object-contain p-1" />
              ) : (
                <Upload className="size-5 text-[var(--text-secondary)]/50" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs text-[var(--text-secondary)]">JPG, PNG, WebP или GIF до 1,5 МБ.</p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
                  <Upload size={14} className="mr-1.5" />
                  {mediaSrc && source === "upload" ? "Заменить файл" : "Выбрать файл"}
                </Button>
                {mediaSrc && source === "upload" ? (
                  <Button type="button" variant="ghost" size="sm" onClick={onClear}>
                    Убрать
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-[var(--base-blue)]/30 p-3">
          <p className="text-xs text-[var(--text-secondary)]">
            Откроется библиотека — найдите иконку по названию и выберите одну.
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => setLibraryOpen(true)}>
            <Images size={14} className="mr-1.5" />
            {mediaId ? "Изменить выбор" : "Открыть библиотеку"}
          </Button>
        </div>
      )}

      {mediaSrc ? (
        <div className="flex items-center gap-3 rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-white p-3">
          <div className="flex size-12 items-center justify-center overflow-hidden rounded-md border border-[var(--border-custom)] bg-[var(--base-blue)]/40">
            <img src={mediaSrc} alt="" className="max-h-full max-w-full object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <Label className="text-xs text-[var(--text-secondary)]">Выбранная иконка</Label>
            <p className="truncate text-sm font-medium text-[var(--text-primary)]">
              {getMediaAssetDisplayName(
                selectedAsset ?? { id: "", name: "Загруженная иконка", src: mediaSrc, createdAt: "" }
              )}
            </p>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onClear}>
            Убрать
          </Button>
        </div>
      ) : null}

      <MediaLibraryPickerDialog
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        selectedId={mediaId}
        onSelect={handleLibrarySelect}
      />

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(event) => {
          void handleUpload(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </div>
  );
}
