"use client";

import { useRef } from "react";
import { Upload, X } from "@phosphor-icons/react";
import { toast } from "sonner";
import { readImageAsDataUrl } from "@/lib/files/read-image-as-data-url";
import { EmployeeAvatar } from "@/components/library/employee-avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface EmployeePhotoUploadProps {
  name: string;
  value?: string;
  onChange: (photo: string | undefined) => void;
}

export function EmployeePhotoUpload({ name, value, onChange }: EmployeePhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;

    try {
      const dataUrl = await readImageAsDataUrl(file);
      onChange(dataUrl);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не удалось загрузить фото");
    }
  };

  return (
    <div className="space-y-2">
      <Label>Фото</Label>
      <div className="flex flex-wrap items-center gap-4">
        <EmployeeAvatar employee={{ name, photo: value }} size="lg" />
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
    </div>
  );
}
