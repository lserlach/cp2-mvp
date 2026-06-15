import type { Employee } from "@/types";
import { cn } from "@/lib/utils";

type AvatarSize = "sm" | "md" | "lg";

const sizeClasses: Record<AvatarSize, string> = {
  sm: "size-10 text-xs",
  md: "size-12 text-sm",
  lg: "size-16 text-base",
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

interface EmployeeAvatarProps {
  employee: Pick<Employee, "name" | "photo">;
  size?: AvatarSize;
  className?: string;
}

export function EmployeeAvatar({ employee, size = "md", className }: EmployeeAvatarProps) {
  if (employee.photo) {
    return (
      <img
        src={employee.photo}
        alt={employee.name}
        className={cn(sizeClasses[size], "shrink-0 rounded-full object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        sizeClasses[size],
        "flex shrink-0 items-center justify-center rounded-full bg-[var(--accent-light)] font-medium text-[var(--accent-blue)]",
        className
      )}
      aria-hidden
    >
      {getInitials(employee.name)}
    </div>
  );
}
