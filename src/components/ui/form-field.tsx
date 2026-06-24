import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

export function FormField({ label, hint, className, children }: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label>{label}</Label>
      {hint ? <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{hint}</p> : null}
      {children}
    </div>
  );
}
