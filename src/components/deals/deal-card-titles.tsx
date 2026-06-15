import type { Deal } from "@/types";
import { cn } from "@/lib/utils";

interface DealCardTitlesProps {
  deal: Pick<Deal, "clientName" | "projectName">;
  titleClassName?: string;
  contactClassName?: string;
  className?: string;
}

export function DealCardTitles({
  deal,
  titleClassName,
  contactClassName,
  className,
}: DealCardTitlesProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className={cn("truncate text-xs text-[var(--text-secondary)]", contactClassName)}>
        {deal.clientName}
      </p>
      <p
        className={cn(
          "truncate text-sm font-medium leading-snug text-[var(--accent-blue)]",
          titleClassName
        )}
      >
        {deal.projectName}
      </p>
    </div>
  );
}
