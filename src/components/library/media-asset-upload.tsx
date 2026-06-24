"use client";

import { useRef } from "react";
import { Image as ImageIcon, Upload, X } from "@phosphor-icons/react";
import { toast } from "sonner";
import { readImageAsDataUrl } from "@/lib/files/read-image-as-data-url";
import { MEDIA_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { cn } from "@/lib/utils";

interface MediaAssetUploadProps {
  label: string;
  hint?: string;
  previewAlt?: string;
  value?: string;
  previewClassName?: string;
  onChange: (src: string | undefined) => void;
  onUploaded?: (payload: { src: string; fileName: string }) => void;
}

export function MediaAssetUpload({
  label,
  hint = MEDIA_FIELD_HINTS.upload,
  previewAlt = "Превью",
  value,
  previewClassName = "h-28 w-44",
  onChange,
  onUploaded,
}: MediaAssetUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;

    try {
      const dataUrl = await readImageAsDataUrl(file);
      onChange(dataUrl);
      onUploaded?.({ src: dataUrl, fileName: file.name.replace(/\.[^.]+$/, "") || "Изображение" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не удалось загрузить изображение");
    }
  };

  const content = (
    <div className="flex flex-wrap items-start gap-4">
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-[var(--base-blue)]",
            previewClassName,
            value && "border-transparent"
          )}
        >
          {value ? (
            <img src={value} alt={previewAlt} className="h-full w-full object-contain p-1" />
          ) : (
            <ImageIcon className="size-8 text-[var(--text-secondary)]/50" aria-hidden />
          )}
        </div>
        <div className="flex min-w-[180px] flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
              <Upload size={14} className="mr-1.5" />
              {value ? "Заменить" : "Загрузить"}
            </Button>
            {value ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange(undefined)}>
                <X size={14} className="mr-1.5" />
                Удалить
              </Button>
            ) : null}
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(event) => {
            void handleFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
    </div>
  );

  return (
    <FormField label={label} hint={hint}>
      {content}
    </FormField>
  );
}
