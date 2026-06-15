import * as React from "react"

import { cn } from "@/lib/utils"

const textareaClassName =
  "app-field flex field-sizing-content min-h-20 w-full px-3 py-2.5 text-base outline-none placeholder:text-[var(--placeholder-foreground)] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(textareaClassName, className)}
      {...props}
    />
  )
}

export { Textarea, textareaClassName }
