"use client";

import { useRef } from "react";
import { Upload, X } from "@phosphor-icons/react";
import { toast } from "sonner";
import { readImageAsDataUrl } from "@/lib/files/read-image-as-data-url";
import { EMPLOYEE_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { cn } from "@/lib/utils";

interface EmployeePhotoUploadProps {
  name: string;
  value?: string;
  onChange: (photo: string | undefined) => void;
  onUploaded?: (payload: { src: string; fileName: string }) => void;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function EmployeePhotoUpload({ name, value, onChange, onUploaded }: EmployeePhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;

    try {
      const dataUrl = await readImageAsDataUrl(file);
      onChange(dataUrl);
      onUploaded?.({ src: dataUrl, fileName: file.name.replace(/\.[^.]+$/, "") || name || "Сотрудник" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не удалось загрузить фото");
    }
  };

  const content = (
    <div className="flex flex-wrap items-start gap-4">
        <div
          className={cn(
            "flex h-28 w-40 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-[var(--base-blue)]",
            value && "bg-transparent"
          )}
        >
          {value ? (
            <img src={value} alt={name} className="h-full w-full object-cover" />
          ) : (
            <span className="text-base font-medium text-[var(--accent-blue)]">{getInitials(name)}</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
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
    <FormField label="Фото" hint={EMPLOYEE_FIELD_HINTS.photo}>
      {content}
    </FormField>
  );
}
