import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { fieldStyles } from "./field-styles";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      {...props}
      className={cn(fieldStyles, "min-h-24 resize-y", className)}
    />
  );
}
