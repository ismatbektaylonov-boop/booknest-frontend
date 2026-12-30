"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label: string;
  previousLabel: string;
  nextLabel: string;
  pageLabel: string;
};

export function Pagination({
  page,
  totalPages,
  onPageChange,
  label,
  previousLabel,
  nextLabel,
  pageLabel,
}: PaginationProps) {
  if (totalPages < 2) return null;

  return (
    <nav
      aria-label={label}
      className="flex w-fit max-w-full items-center gap-2"
    >
      <Button
        variant="outline"
        size="icon"
        aria-label={previousLabel}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
      </Button>
      <span
        className="min-w-0 px-2 text-center text-small tabular-nums text-muted-foreground"
        aria-current="page"
        aria-live="polite"
      >
        {pageLabel}
      </span>
      <Button
        variant="outline"
        size="icon"
        aria-label={nextLabel}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
      </Button>
    </nav>
  );
}
