import "server-only";
import { cache } from "react";
import { getServerGraphQLClient } from "@/graphql/client/server";
import { readPublicQuery } from "@/graphql/errors/read-query";
import {
  GetHotelDetailsDocument,
  GetRelatedHotelsDocument,
} from "@/graphql/generated/graphql";

export const getProperty = cache(async (slug: string) => {
  const client = await getServerGraphQLClient();
  return readPublicQuery(
    client
      .query({
        query: GetHotelDetailsDocument,
        variables: { slug },
      })
      .then(({ data }) => data?.getHotel),
  );
});

export async function getRelatedProperties(cityId: string, hotelSlug: string) {
  const client = await getServerGraphQLClient();
  const result = await readPublicQuery(
    client
      .query({
        query: GetRelatedHotelsDocument,
        variables: { cityId, input: { pageSize: 5 } },
      })
      .then(({ data }) => data?.getHotelsByCity.items),
  );
  return result.ok
    ? result.data
        .filter(
          (hotel) =>
            hotel.hotelStatus === "ACTIVE" && hotel.hotelSlug !== hotelSlug,
        )
        .slice(0, 3)
    : [];
}
