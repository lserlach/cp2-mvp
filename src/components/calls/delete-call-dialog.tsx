"use client";

import { toast } from "sonner";
import { useCallsStore } from "@/stores/calls-store";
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

interface DeleteCallDialogProps {
  target: { id: string; title: string } | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: (id: string) => void;
}

export function DeleteCallDialog({ target, onOpenChange, onDeleted }: DeleteCallDialogProps) {
  const deleteCall = useCallsStore((s) => s.deleteCall);

  const handleDelete = () => {
    if (!target) return;
    const deleted = deleteCall(target.id);
    if (!deleted) {
      toast.error("Не удалось удалить звонок");
      return;
    }
    onDeleted?.(target.id);
    onOpenChange(false);
    toast.success("Звонок удалён");
  };

  return (
    <AlertDialog open={!!target} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Удалить «{target?.title}»?</AlertDialogTitle>
          <AlertDialogDescription>
            Звонок, транскрипт и AI-анализ будут удалены без возможности восстановления.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Отмена</AlertDialogCancel>
          <AlertDialogAction
            className="bg-[var(--error)] hover:bg-[var(--error)]/90"
            onClick={handleDelete}
          >
            Удалить
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
