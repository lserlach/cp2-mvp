"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, MagnifyingGlass } from "@phosphor-icons/react";
import { useLibraryStore } from "@/stores/library-store";
import { filterMediaAssetsByQuery, getMediaAssetDisplayName } from "@/lib/library/media-assets";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { LibraryMediaAsset } from "@/types";

interface MediaLibraryPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedId?: string;
  onSelect: (asset: LibraryMediaAsset) => void;
  title?: string;
}

export function MediaLibraryPickerDialog({
  open,
  onOpenChange,
  selectedId,
  onSelect,
  title = "Библиотека иконок",
}: MediaLibraryPickerDialogProps) {
  const mediaAssets = useLibraryStore((state) => state.mediaAssets);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) {
      setQuery("");
    }
  }, [open]);

  const filteredAssets = useMemo(
    () => filterMediaAssetsByQuery(mediaAssets, query),
    [mediaAssets, query]
  );

  const handleSelect = (asset: LibraryMediaAsset) => {
    onSelect(asset);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-4 overflow-hidden p-6 sm:max-w-2xl">
        <DialogHeader className="shrink-0">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Выберите одну иконку — клик по карточке применит выбор.</DialogDescription>
        </DialogHeader>

        <div className="relative shrink-0">
          <MagnifyingGlass
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск по названию..."
            className="pl-9"
            autoFocus
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {mediaAssets.length === 0 ? (
            <div className="rounded-[var(--radius-control)] border border-dashed border-[var(--border-custom)] px-4 py-10 text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                Библиотека пуста. Загрузите иконку или добавьте файлы в разделе{" "}
                <Link href="/library/media" className="text-[var(--accent-blue)] hover:underline">
                  «Иконки и изображения»
                </Link>
                .
              </p>
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="rounded-[var(--radius-control)] border border-dashed border-[var(--border-custom)] px-4 py-10 text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                По запросу «{query.trim()}» ничего не найдено.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filteredAssets.map((asset) => {
                const selected = asset.id === selectedId;
                const name = getMediaAssetDisplayName(asset);

                return (
                  <button
                    key={asset.id}
                    type="button"
                    title={name}
                    onClick={() => handleSelect(asset)}
                    className={cn(
                      "group flex flex-col overflow-hidden rounded-[var(--radius-control)] border bg-white text-left transition-colors",
                      selected
                        ? "border-[var(--accent-blue)] ring-2 ring-[var(--accent-blue)]/20"
                        : "border-[var(--border-custom)] hover:border-[var(--accent-blue)]/40"
                    )}
                  >
                    <div className="relative flex aspect-square items-center justify-center bg-[var(--base-blue)] p-3">
                      <img src={asset.src} alt="" className="max-h-full max-w-full object-contain" />
                      {selected ? (
                        <span className="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-[var(--accent-blue)] text-white">
                          <Check size={12} weight="bold" />
                        </span>
                      ) : null}
                    </div>
                    <div className="border-t border-[var(--border-custom)] px-2 py-2">
                      <p className="truncate text-xs font-medium text-[var(--text-primary)]">{name}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
