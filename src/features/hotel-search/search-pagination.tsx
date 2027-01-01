"use client";

import { useTranslations } from "next-intl";
import { Pagination } from "@/components/ui/pagination";
import { useRouter } from "@/i18n/navigation";
import { searchQuery, type SearchState } from "./search-state";

export function SearchPagination({
  state,
  page,
  totalPages,
}: {
  state: SearchState;
  page: number;
  totalPages: number;
}) {
  const t = useTranslations("SearchResults");
  const router = useRouter();

  if (totalPages < 2) return null;
  return (
    <div className="mt-7 flex justify-center border-t border-border pt-5">
      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={(page) =>
          router.push({
            pathname: "/search",
            query: searchQuery({ ...state, page: String(page) }),
          })
        }
        label={t("pages")}
        previousLabel={t("previous")}
        nextLabel={t("next")}
        pageLabel={t("page", { page, totalPages })}
      />
    </div>
  );
}
