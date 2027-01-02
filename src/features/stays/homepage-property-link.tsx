"use client";

import { useSearchParams } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { readStay, stayQuery } from "@/features/hotel-details/stay-selection";

export function HomepagePropertyLink({
  pathname,
  name,
}: {
  pathname: string;
  name: string;
}) {
  const search = useSearchParams();
  const params = Object.fromEntries(
    [...search.keys()].map((key) => {
      const values = search.getAll(key);
      return [key, values.length === 1 ? values[0] : values];
    }),
  );
  return (
    <Link
      href={{ pathname, query: stayQuery(readStay(params).draft) }}
      prefetch={false}
      className="underline-offset-4 hover:underline"
    >
      {name}
    </Link>
  );
}
