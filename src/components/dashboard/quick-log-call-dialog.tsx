"use client";

import { useState } from "react";
import { useDealsStore } from "@/stores/deals-store";
import { AddCallModal } from "@/components/calls/add-call-modal";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { formatDealOptionLabel } from "@/lib/deal-display";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface QuickLogCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickLogCallDialog({ open, onOpenChange }: QuickLogCallDialogProps) {
  const deals = useDealsStore((s) => s.deals);
  const activeDeals = deals.filter((d) => d.status !== "won" && d.status !== "lost");
  const [dealId, setDealId] = useState(activeDeals[0]?.id ?? "");
  const [addCallOpen, setAddCallOpen] = useState(false);

  const handleContinue = () => {
    if (!dealId) return;
    onOpenChange(false);
    setAddCallOpen(true);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Зафиксировать звонок</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label>Выберите сделку</Label>
            <Select value={dealId} onValueChange={(v) => v && setDealId(v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Сделка" />
              </SelectTrigger>
              <SelectContent>
                {activeDeals.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {formatDealOptionLabel(d)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button onClick={handleContinue} disabled={!dealId}>
              Продолжить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {dealId && (
        <AddCallModal
          open={addCallOpen}
          onOpenChange={setAddCallOpen}
          dealId={dealId}
        />
      )}
    </>
  );
}
