import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const alertVariants = cva("rounded-md border px-4 py-3 text-small", {
  variants: {
    variant: {
      default: "border-border bg-muted text-foreground",
      success: "border-success/25 bg-success-surface text-success",
      warning: "border-warning/25 bg-warning-surface text-warning",
      destructive:
        "border-destructive/25 bg-destructive-surface text-destructive",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Alert({
  variant,
  className,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div {...props} className={cn(alertVariants({ variant }), className)} />
  );
}

export function AlertTitle({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cn("font-semibold", className)} />;
}

export function AlertDescription({ className, ...props }: ComponentProps<"p">) {
  return <p {...props} className={cn("mt-1", className)} />;
}
