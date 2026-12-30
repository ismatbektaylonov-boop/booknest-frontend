import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "min-w-0 rounded-lg border border-border bg-card text-card-foreground",
        className,
      )}
    />
  );
}

export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn("grid gap-2 px-5 pt-5 sm:px-6 sm:pt-6", className)}
    />
  );
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div {...props} className={cn("px-5 py-5 sm:px-6 sm:py-6", className)} />
  );
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6",
        className,
      )}
    />
  );
}
