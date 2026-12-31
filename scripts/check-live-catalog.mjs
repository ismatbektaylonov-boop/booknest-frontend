import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { concatAST, parse, print, separateOperations } from "graphql";
import { supportedLocales } from "../src/i18n/locales.ts";

const target = URL.parse(process.env.NEXT_PUBLIC_GRAPHQL_URL ?? "");
assert.ok(
  target &&
    ["http:", "https:"].includes(target.protocol) &&
    !target.username &&
    !target.password &&
    !target.search &&
    !target.hash,
  "Set the public GraphQL URL first.",
);

const documents = await Promise.all(
  ["catalog/catalog", "search/search", "availability/availability"].map(
    async (name) =>
      parse(
        await readFile(
          new URL(`../src/graphql/operations/${name}.graphql`, import.meta.url),
          "utf8",
        ),
      ),
  ),
);
const operations = separateOperations(concatAST(documents));

async function request(locale, query, variables = {}) {
  const response = await fetch(target, {
    method: "POST",
    headers: { "Accept-Language": locale, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, 200, `GraphQL HTTP status for ${locale}`);
  const result = await response.json();
  assert.ok(
    result.data && !result.errors,
    `GraphQL query failed for ${locale}`,
  );
  return {
    data: result.data,
    language: response.headers.get("content-language"),
  };
}

const page = { input: { page: 1, pageSize: 10 } };
const sample =
  'query LocaleProbe { getCountry(slug: "japan") { _id countryName } }';
const localeResults = await Promise.all(
  supportedLocales.map(async (locale) => {
    const result = await request(locale, sample);
    assert.equal(result.language, locale);
    assert.ok(result.data.getCountry.countryName);
    return result.data.getCountry;
  }),
);
assert.equal(new Set(localeResults.map((item) => item._id)).size, 1);
assert.ok(
  new Set(localeResults.map((item) => item.countryName)).size > 1,
  "Expected an existing country with localized names.",
);
const fallback = await request("fr-FR", sample);
assert.equal(fallback.language, "en");
assert.deepEqual(fallback.data.getCountry, localeResults[0]);
console.log(
  "Five concurrent locale reads returned the same ID and the requested Content-Language. Unsupported language fell back to English.",
);

for (const [path, operationName] of Object.entries({
  getCountries: "GetCountries",
  getFeaturedCountries: "GetFeaturedCountries",
  getCities: "GetCities",
  getFeaturedCities: "GetFeaturedCities",
  getCategories: "GetCategories",
  getAmenities: "GetAmenities",
  getHotels: "GetHotels",
  getFeaturedHotels: "GetFeaturedHotels",
})) {
  const locales = ["GetCountries", "GetCategories"].includes(operationName)
    ? supportedLocales
    : ["en"];
  const totals = await Promise.all(
    locales.map(async (locale) => {
      const { data, language } = await request(
        locale,
        print(operations[operationName]),
        page,
      );
      assert.equal(language, locale);
      assert.ok(Array.isArray(data[path].items));
      assert.ok(data[path].total >= data[path].items.length);
      return `${locale}: ${data[path].total}`;
    }),
  );
  console.log(operationName, totals.join(", "));
}

const suggestions = await request(
  "ko",
  print(operations.GetSearchSuggestions),
  { input: { search: "일본" } },
);
assert.equal(suggestions.language, "ko");
assert.ok(
  suggestions.data.getSearchSuggestions.countries.some(
    ({ slug }) => slug === "japan",
  ),
);
const search = await request("en", print(operations.SearchHotels), {
  input: { adults: 2, pageSize: 6 },
});
assert.ok(Array.isArray(search.data.searchHotels.items));
console.log(
  "SearchHotels and Korean GetSearchSuggestions succeeded. SearchHotels total =",
  search.data.searchHotels.total,
);
