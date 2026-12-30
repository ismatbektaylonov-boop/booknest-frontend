import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { fieldStyles } from "./field-styles";

export function Input({
  className,
  type = "text",
  ...props
}: ComponentProps<"input">) {
  return (
    <input
      {...props}
      type={type}
      className={cn(fieldStyles, "min-h-11", className)}
    />
  );
}
