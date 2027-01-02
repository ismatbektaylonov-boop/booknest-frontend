import "server-only";
import { getLocale } from "next-intl/server";
import { roomCurrencies } from "./currencies";
import { getServerGraphQLClient } from "@/graphql/client/server";
import { readPublicQuery } from "@/graphql/errors/read-query";
import {
  GetAmenitiesDocument,
  GetCategoriesDocument,
  GetCitiesDocument,
  GetCountriesDocument,
} from "@/graphql/generated/graphql";

export async function getSearchReferences() {
  const [client, locale] = await Promise.all([
    getServerGraphQLClient(),
    getLocale(),
  ]);
  const displayNames = new Intl.DisplayNames(locale, { type: "currency" });
  const input = { pageSize: 50 };
  const [countries, cities, categories, amenities] = await Promise.all([
    readPublicQuery(
      client
        .query({ query: GetCountriesDocument, variables: { input } })
        .then(({ data }) => data?.getCountries.items),
    ),
    readPublicQuery(
      client
        .query({ query: GetCitiesDocument, variables: { input } })
        .then(({ data }) => data?.getCities.items),
    ),
    readPublicQuery(
      client
        .query({ query: GetCategoriesDocument, variables: { input } })
        .then(({ data }) => data?.getCategories.items),
    ),
    readPublicQuery(
      client
        .query({ query: GetAmenitiesDocument, variables: { input } })
        .then(({ data }) => data?.getAmenities.items),
    ),
  ]);

  return {
    currencies: roomCurrencies.map((code) => ({
      code,
      name: displayNames.of(code) ?? code,
    })),
    countries: countries.ok
      ? countries.data.map(({ _id, countryName, countrySlug }) => ({
          id: _id,
          name: countryName,
          slug: countrySlug,
        }))
      : [],
    cities: cities.ok
      ? cities.data.map(({ _id, countryId, cityName, citySlug }) => ({
          id: _id,
          countryId,
          name: cityName,
          slug: citySlug,
        }))
      : [],
    categories: categories.ok
      ? categories.data.map(({ _id, categoryName }) => ({
          id: _id,
          name: categoryName,
        }))
      : [],
    amenities: amenities.ok
      ? amenities.data.map(({ _id, amenityName, amenitySlug }) => ({
          slug: amenitySlug,
          id: _id,
          name: amenityName,
        }))
      : [],
    incomplete: !countries.ok || !cities.ok || !categories.ok || !amenities.ok,
  };
}

export type SearchReferences = Awaited<ReturnType<typeof getSearchReferences>>;
