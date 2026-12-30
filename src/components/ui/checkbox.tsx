"use client";

import { Check, Minus } from "lucide-react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { choiceStyles } from "./field-styles";

export function Checkbox({
  className,
  ...props
}: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      {...props}
      className={cn(
        choiceStyles,
        "rounded-sm data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary disabled:data-[state=indeterminate]:border-input disabled:data-[state=indeterminate]:bg-disabled",
        className,
      )}
    >
      <CheckboxPrimitive.Indicator className="group grid place-items-center">
        <Check
          aria-hidden="true"
          className="size-3.5 group-data-[state=indeterminate]:hidden"
        />
        <Minus
          aria-hidden="true"
          className="hidden size-3.5 group-data-[state=indeterminate]:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
