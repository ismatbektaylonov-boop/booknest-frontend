import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12",
        className,
      )}
    />
  );
}

export function Section({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      {...props}
      className={cn("scroll-mt-24 py-10 sm:py-14 lg:py-16", className)}
    />
  );
}

type HeadingProps = {
  id?: string;
  title: string;
  description?: string;
  className?: string;
};

export function SectionHeading({
  id,
  title,
  description,
  className,
}: HeadingProps) {
  return (
    <div className={cn("mb-6 grid gap-2 sm:mb-8", className)}>
      <h2 id={id} className="font-display text-h2 text-primary">
        {title}
      </h2>
      {description && (
        <p className="max-w-prose text-small text-muted-foreground sm:text-body">
          {description}
        </p>
      )}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  className,
  children,
}: HeadingProps & { children?: ReactNode }) {
  return (
    <header className={cn("grid content-center gap-4", className)}>
      {children}
      <h1 className="max-w-[13ch] font-display text-display">{title}</h1>
      {description && <p className="max-w-[36ch] text-body">{description}</p>}
    </header>
  );
}

const columnStyles = {
  2: "md:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 xl:grid-cols-4",
};

export function ResponsiveGrid({
  columns = 3,
  className,
  ...props
}: ComponentProps<"div"> & { columns?: keyof typeof columnStyles }) {
  return (
    <div
      {...props}
      className={cn(
        "grid min-w-0 gap-4 sm:gap-5",
        columnStyles[columns],
        className,
      )}
    />
  );
}
