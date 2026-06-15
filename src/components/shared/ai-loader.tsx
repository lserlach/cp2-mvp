"use client";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface AILoaderProps {
  status: string | null;
  onCancel?: () => void;
}

export function AILoader({ status, onCancel }: AILoaderProps) {
  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--border-custom)] bg-[var(--accent-light)] p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <p className="text-sm font-medium text-[var(--text-primary)]">AI обрабатывает данные...</p>
          <p className="mt-1 text-sm text-[var(--accent-blue)]">{status ?? "Запуск..."}</p>
          <Progress className="mt-3 h-1.5" value={status ? 60 : 20} />
        </div>
        {onCancel && (
          <Button variant="outline" size="sm" onClick={onCancel}>
            Отменить
          </Button>
        )}
      </div>
    </div>
  );
}
