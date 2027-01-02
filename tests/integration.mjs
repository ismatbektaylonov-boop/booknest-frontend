import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { setTimeout } from "node:timers/promises";
import { buildSchema, graphql } from "graphql";
import { chromium } from "playwright-core";
import {
  createHotelDetailsFixture,
  exerciseHotelDetails,
} from "./hotel-details.mjs";
import {
  initialSearch,
  searchInput,
  validateSearch,
  writeSearch,
} from "../src/features/hotel-search/search-params.ts";
import {
  changeCurrency,
  defaultSearch,
  minorPrice,
  priceInput,
  readSearchState,
  searchQuery,
  searchVariables,
  validateSearchState,
} from "../src/features/hotel-search/search-state.ts";
import { catalogImage } from "../src/features/stays/catalog-media.ts";
import credits from "../src/features/stays/image-credits.json" with { type: "json" };
import { supportedLocales } from "../src/i18n/locales.ts";

const fixtureTime = Date.UTC(2027, 0, 1, 18);
for (const [draft, expected] of [
  [{ checkIn: "2027-02-30", checkOut: "2027-03-03" }, "invalidDates"],
  [{ checkIn: "2026-12-30", checkOut: "2027-01-04" }, "pastDate"],
  [{ checkIn: "2027-02-05", checkOut: "2027-02-03" }, "dateOrder"],
  [{ checkIn: "2027-01-05", checkOut: "2027-02-05" }, "stayLimit"],
  [{ adults: "3", children: "200" }, "guestLimit"],
  [{ rooms: "3" }, "adultsPerRoom"],
  [{ checkIn: "2027-02-03", checkOut: "2027-02-05", rooms: "2" }, null],
]) {
  assert.equal(
    validateSearch({ ...initialSearch, ...draft }, fixtureTime),
    expected,
  );
}
const countryDraft = {
  ...initialSearch,
  destination: "Japan",
  countrySlug: "japan",
  adults: "3",
};
assert.deepEqual(searchInput(countryDraft), {
  adults: 3,
  children: 0,
  rooms: 1,
  countrySlug: "japan",
});
assert.equal(
  writeSearch(countryDraft, new URLSearchParams("tag=a&tag=b")).toString(),
  "tag=a&tag=b&destination=Japan&adults=3&countrySlug=japan",
);

const localCover =
  "/uploads/hotels/swissotel-nankai-osaka/gallery-8682612-e6bad109a2ff.webp";
const brokenCover =
  "/uploads/hotels/sofitel-munich-bayerpost/cover-60406147-f01bff40db40.webp";
const cityCover = Object.keys(credits).find((url) =>
  url.includes("Mercure_Kyoto_Station_1F_lobby_20220122-001.jpg"),
);
assert.ok(cityCover);
const externalCover = Object.keys(credits).find((url) =>
  url.includes("Fairmont_Tokyo_03.jpg"),
);
assert.ok(externalCover);
const approvedOrigin = "http://127.0.0.1:7400";
assert.equal(
  catalogImage(localCover, "Test", approvedOrigin, "swissotel-nankai-osaka")
    ?.src,
  approvedOrigin + localCover,
);
assert.ok(
  catalogImage(
    approvedOrigin + localCover,
    "Test",
    approvedOrigin,
    "swissotel-nankai-osaka",
  )?.credit?.derivative,
);
assert.ok(
  catalogImage(externalCover, "Test", approvedOrigin, "fairmont-tokyo")?.credit
    ?.source,
);
assert.equal(
  catalogImage(externalCover, "Test", approvedOrigin, "swissotel-nankai-osaka"),
  undefined,
);
for (const source of [
  "/uploads/hotels/unreviewed/cover.webp",
  "https://other.example" + localCover,
  approvedOrigin + "/uploads/rooms/foo/bar/cover.webp",
  approvedOrigin + "/uploads/hotels/../hotels" + localCover.slice(15),
  localCover + "?query=x",
  "//other.example" + localCover,
  externalCover.replace("https://", "https://login@"),
  externalCover + "?param=1",
  "data:image/png,fixture",
])
  assert.equal(
    catalogImage(source, "Test", approvedOrigin, "swissotel-nankai-osaka"),
    undefined,
    source,
  );

assert.equal(minorPrice("12,34", "EUR", "ru"), "1234");
assert.equal(minorPrice("9800", "JPY", "ja"), "9800");
assert.equal(minorPrice("12.5", "KWD", "en"), "12500");
assert.equal(minorPrice("1.02", "JPY", "ja"), null);
assert.equal(minorPrice("0.00", "EUR", "en"), null);
assert.equal(minorPrice("90071992547409.92", "USD", "en"), null);
assert.equal(priceInput("1234", "EUR", "ru"), "12,34");
assert.equal(priceInput("12500", "KWD", "en"), "12.5");
assert.equal(
  validateSearchState({ ...defaultSearch, sort: "PRICE_DESC" }),
  "currencyRequired",
);
assert.equal(
  validateSearchState({ ...defaultSearch, currency: "XXX" }),
  "invalidCurrency",
);
assert.equal(
  validateSearchState({
    ...defaultSearch,
    currency: "JPY",
    minPrice: "4",
    maxPrice: "3",
  }),
  "priceOrder",
);
assert.equal(
  validateSearchState({ ...defaultSearch, sort: "DISTANCE_ASC" }),
  "invalidFilters",
);
assert.equal(readSearchState({ page: ["1", "2"] }).malformed, true);
assert.deepEqual(
  changeCurrency(
    { ...defaultSearch, currency: "JPY", sort: "PRICE_DESC", minPrice: "20" },
    "",
  ),
  defaultSearch,
);
const parsed = readSearchState({
  destination: "Seoul",
  hotelName: "Example",
  stars: ["3", "5"],
  featured: "false",
  currency: "krw",
  minPrice: "100",
  page: "4",
});
assert.equal(validateSearchState(parsed.state), null);
assert.deepEqual(searchQuery(parsed.state).stars, ["3", "5"]);
assert.deepEqual(searchVariables(parsed.state), {
  adults: 2,
  children: 0,
  rooms: 1,
  destination: "Seoul",
  hotelName: "Example",
  stars: [3, 5],
  featured: false,
  currency: "KRW",
  minPrice: 100,
  sort: "NEWEST",
  page: 4,
  pageSize: 12,
});

const app = "http://127.0.0.1:7016";
const catalogs = {
  en: ["Japan", "Luxury hotels", "Tokyo"],
  uz: ["Yaponiya", "Hashamatli mehmonxonalar", "Tokio"],
  ko: ["일본", "럭셔리 호텔", "도쿄"],
  ru: ["Япония", "Отели класса люкс", "Токио"],
  ja: ["日本", "高級ホテル", "東京"],
};
const schema = buildSchema(
  await readFile(
    new URL("../src/graphql/schema.graphql", import.meta.url),
    "utf8",
  ),
);
const calls = [];
const applicationErrors = {
  validation: "BAD_USER_INPUT",
  unauthorized: "UNAUTHENTICATED",
  forbidden: "FORBIDDEN",
  missing: "NOT_FOUND",
};
let failure;
let delayedSuggestion;
let publishFixture = false;
let richFixture = false;
let featureProperty = false;
const detailFixture = createHotelDetailsFixture(localCover);
let holdSearch;
const media = {
  [localCover]: await readFile(
    process.env.BOOKNEST_FIXTURE_MEDIA_ROOT
      ? process.env.BOOKNEST_FIXTURE_MEDIA_ROOT + localCover
      : new URL("../public/images/booknest/stay-luxury.webp", import.meta.url),
  ),
};
async function routeFixtureImages(page) {
  for (const [url, file] of [
    [externalCover, process.env.BOOKNEST_FIXTURE_EXTERNAL_IMAGE],
    [cityCover, process.env.BOOKNEST_FIXTURE_KYOTO_IMAGE],
  ]) {
    const bytes = await readFile(
      file ??
        new URL(
          "../public/images/booknest/stay-boutique.webp",
          import.meta.url,
        ),
    );
    await page.route(url, (route) =>
      route.fulfill({
        body: bytes,
        contentType: file ? "image/jpeg" : "image/webp",
      }),
    );
  }
}
const screenshotDir = process.env.BOOKNEST_SCREENSHOT_DIR;
if (screenshotDir) await mkdir(screenshotDir, { recursive: true });

function pageOf(items) {
  return { items, page: 1, pageSize: 20, total: items.length };
}

function makeCatalog(locale) {
  const [countryName, categoryName, cityName] = catalogs[locale];
  const country = {
    _id: "507f1f77bcf86cd799439011",
    countryName,
    countrySlug: "japan",
    countryCode: "JP",
    countryCurrency: "JPY",
    countryFeatured: true,
  };
  const city = {
    _id: "507f1f77bcf86cd799439012",
    countryId: country._id,
    cityName,
    citySlug: "tokyo",
    cityFeatured: true,
    cityTimezone: "Asia/Tokyo",
  };
  const category = {
    _id: "507f1f77bcf86cd799439013",
    categoryName,
    categorySlug: "luxury-hotels",
    categoryOrder: 1,
  };
  const hotel = {
    _id: "507f1f77bcf86cd799439014",
    countryId: country._id,
    cityId: city._id,
    categoryId: category._id,
    hotelName: "Fixture hotel",
    hotelSlug: "fixture-hotel",
    hotelStars: 4,
    hotelFeatured: true,
    hotelImages: [],
  };
  const otherCategory = {
    ...category,
    _id: "507f1f77bcf86cd799439015",
    categoryName: "Boutique hotels",
    categorySlug: "boutique-hotels",
    categoryOrder: 2,
  };
  const amenityNames = {
    en: ["Free Wi-Fi", "Breakfast"],
    uz: ["Bepul Wi-Fi", "Nonushta"],
    ko: ["무료 Wi-Fi", "조식"],
    ru: ["Бесплатный Wi-Fi", "Завтрак"],
    ja: ["無料Wi-Fi", "朝食"],
  }[locale];
  const amenities = amenityNames.map((amenityName, index) => ({
    _id: "507f1f77bcf86cd79943901" + (6 + index),
    amenityName,
    amenitySlug: ["free-wi-fi", "breakfast"][index],
    amenityOrder: index + 1,
  }));
  return { country, city, category, otherCategory, hotel, amenities };
}

function findFixtures(input, catalog) {
  const { country, city, category, otherCategory, hotel, amenities } = catalog;
  const currency = input.currency ?? "JPY";
  const precision = ["JPY", "KRW"].includes(currency) ? 0 : 2;
  const nights = input.checkIn && input.checkOut ? 3 : null;
  const fixtures = [
    ["Fixture · Swissôtel Nankai Osaka", localCover, true, 26800],
    ["Fixture · Fairmont Tokyo", externalCover, true, 21600],
    ["Fixture · Mercure Kyoto Station", cityCover, true, 19200],
    ["Fixture · Missing cover", brokenCover, false, null],
    [
      "Fixture · Blocked media",
      "https://other.example/outsider.jpg",
      false,
      null,
    ],
  ].map(([name, url, isDemo, rate], index) => ({
    country,
    city:
      index === 0
        ? { ...city, cityName: "Osaka", citySlug: "osaka" }
        : index === 2
          ? { ...city, cityName: "Kyoto", citySlug: "kyoto" }
          : city,
    category: index % 2 ? otherCategory : category,
    amenities,
    hotel: {
      ...hotel,
      _id: "507f1f77bcf86cd79943902" + index,
      hotelSlug: credits[url]?.hotelSlug ?? "isolated-fixture-" + index,
      hotelName: name,
      hotelStars: index % 2 ? 4 : 5,
      hotelImages: [{ alt: name + " cover", isCover: true, url, sortOrder: 0 }],
    },
    offers:
      rate === null
        ? []
        : [
            {
              roomType: {
                _id: "507f1f77bcf86cd79943903" + index,
                roomTypeName: "Isolated fixture room",
                roomTypeSlug: "fixture-room",
                roomMaxAdults: 4,
                roomMaxChildren: 2,
                roomMaxGuests: 6,
                isDemo,
              },
              roomAmenities: amenities,
              currency,
              currencyMinorUnits: precision,
              nightlyPrice: rate,
              estimatedTotalPrice: nights ? rate * nights * input.rooms : null,
              nights,
              rooms: input.rooms,
            },
          ],
    offerCount: rate === null ? 0 : 1,
  }));
  const rows = input.hotelName === "No match" ? [] : fixtures;
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 12;
  return {
    page,
    pageSize,
    total: rows.length,
    items: rows.slice((page - 1) * pageSize, page * pageSize),
    dateAware: Boolean(nights),
  };
}

const fixture = createServer(async (request, response) => {
  response.setHeader("Access-Control-Allow-Origin", app);
  response.setHeader(
    "Access-Control-Allow-Headers",
    "accept-language, content-type",
  );
  response.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  response.setHeader("Content-Type", "application/json");
  if (request.method === "GET" && request.url.startsWith("/uploads/hotels/")) {
    if (media[request.url])
      return response
        .writeHead(200, { "Content-Type": "image/webp" })
        .end(media[request.url]);
    return response.writeHead(404).end();
  }
  if (request.method === "OPTIONS") return response.writeHead(204).end();
  if (request.method !== "POST" || request.url !== "/graphql")
    return response.writeHead(404).end();

  try {
    let body = "";
    for await (const chunk of request) body += chunk;
    const input = JSON.parse(body);
    const locale = request.headers["accept-language"];
    const fromBrowser = request.headers.origin === app;
    calls.push({
      locale,
      fromBrowser,
      operation: input.operationName,
      variables: input.variables,
    });
    assert.equal(request.headers.authorization, undefined);
    assert.equal(request.headers.cookie, undefined);
    assert.ok(supportedLocales.includes(locale));
    assert.ok(
      input.query.trim().startsWith("query ") &&
        !input.query.includes("mutation "),
    );

    const search = input.variables?.input?.search;
    if (input.operationName === "SearchHotels" && holdSearch) await holdSearch;
    if (fromBrowser && search === "old" && delayedSuggestion)
      await delayedSuggestion;
    if (failure === "network") return response.destroy();
    if (failure === "unavailable") return response.writeHead(503).end("{}");
    if (applicationErrors[failure]) {
      return response.end(
        JSON.stringify({
          errors: [
            {
              message: "mock internal detail",
              extensions: { code: applicationErrors[failure] },
            },
          ],
        }),
      );
    }

    const catalog = makeCatalog(locale);
    const { country, city, category, otherCategory, hotel, amenities } =
      catalog;
    const rootValue = {
      getFeaturedCountries: pageOf(failure === "empty" ? [] : [country]),
      getFeaturedCities: pageOf(failure === "empty" ? [] : [city]),
      getCountries: pageOf([country]),
      getCities: pageOf([city]),
      getCategories: pageOf(
        failure === "empty"
          ? []
          : richFixture
            ? [category, otherCategory]
            : [category],
      ),
      getAmenities: pageOf(amenities),
      getFeaturedHotels: pageOf(
        featureProperty
          ? [
              detailFixture
                .root(catalog, locale)
                .getHotel({ slug: "fairmont-tokyo" }),
            ]
          : publishFixture
            ? [hotel]
            : [],
      ),
      ...detailFixture.root(catalog, locale),
      getSearchSuggestions: {
        cities: [],
        hotels: [],
        countries: [
          {
            _id: country._id,
            slug: country.countrySlug,
            name: search === "old" ? "Old fixture" : country.countryName,
          },
        ],
      },
      searchHotels: () =>
        richFixture
          ? findFixtures(input.variables.input, catalog)
          : {
              ...pageOf(
                publishFixture && failure !== "empty"
                  ? [
                      {
                        country,
                        city,
                        category,
                        hotel,
                        amenities: [],
                        offerCount: 0,
                        offers: [],
                      },
                    ]
                  : [],
              ),
              dateAware: Boolean(input.variables?.input?.checkIn),
            },
    };
    const result = await graphql({
      schema,
      source: input.query,
      operationName: input.operationName,
      variableValues: input.variables,
      rootValue,
    });
    response.end(JSON.stringify(result));
  } catch (error) {
    console.error(error);
    response.writeHead(500).end("{}");
  }
});

fixture.listen(0, "127.0.0.1");
await once(fixture, "listening");
const graphQL = `http://127.0.0.1:${fixture.address().port}/graphql`;
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "dev",
    "--hostname",
    "127.0.0.1",
    "--port",
    "7016",
  ],
  {
    detached: true,
    env: {
      ...process.env,
      NEXT_PUBLIC_GRAPHQL_URL: graphQL,
      NEXT_TELEMETRY_DISABLED: "1",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
const exited = once(server, "exit");
let log = "";
server.stdout.on("data", (chunk) => {
  log += chunk;
});
server.stderr.on("data", (chunk) => {
  log += chunk;
});

let browser;
try {
  for (let attempt = 0; !log.includes("Ready in") && attempt < 80; attempt++) {
    assert.equal(server.exitCode, null, log);
    await setTimeout(250);
  }
  assert.match(log, /Ready in/);

  for (const [path, headers, expected] of [
    ["/", { "Accept-Language": "fr" }, "/en"],
    ["/?from=home", { "Accept-Language": "ko-KR" }, "/ko?from=home"],
    ["/", { "Accept-Language": "ko", Cookie: "NEXT_LOCALE=ja" }, "/ja"],
  ]) {
    const response = await fetch(app + path, { headers, redirect: "manual" });
    assert.equal(response.status, 307);
    assert.equal(response.headers.get("location"), expected);
  }
  for (const path of ["/fr", "/api/missing", "/_next/missing"]) {
    const response = await fetch(app + path, { redirect: "manual" });
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get("location"), null);
  }
  for (const path of [
    "/favicon.ico",
    "/logos/booknest-green.png",
    "/logos/booknest-gold.png",
    "/design-system",
    "/en/help",
    "/ja/sign-in",
  ]) {
    assert.equal(
      (await fetch(app + path, { redirect: "manual" })).status,
      200,
      path,
    );
  }

  await Promise.all(
    supportedLocales.map(async (locale) => {
      const response = await fetch(`${app}/${locale}`, {
        headers: { "Accept-Language": "fr", Cookie: "NEXT_LOCALE=ru" },
        redirect: "manual",
      });
      assert.equal(response.status, 200);
      const html = await response.text();
      assert.ok(html.includes(`<html lang="${locale}"`));
      assert.ok(
        catalogs[locale].every((value) => html.includes(value)),
        locale,
      );
      assert.ok(
        [
          "GetFeaturedCountries",
          "GetFeaturedCities",
          "GetCategories",
          "GetFeaturedHotels",
        ].every((operation) =>
          calls.some(
            (call) =>
              !call.fromBrowser &&
              call.locale === locale &&
              call.operation === operation,
          ),
        ),
      );
    }),
  );

  browser = await chromium.launch(
    process.env.BOOKNEST_BROWSER_EXECUTABLE
      ? { executablePath: process.env.BOOKNEST_BROWSER_EXECUTABLE }
      : { channel: "chrome" },
  );

  for (const [locale, width] of [
    ["en", 375],
    ["uz", 768],
    ["ko", 1440],
    ["ru", 768],
    ["ja", 375],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    await page.goto(`${app}/${locale}`);
    await page
      .getByRole("heading", { name: catalogs[locale][0], exact: true })
      .waitFor();
    assert.equal(await page.locator("html").getAttribute("lang"), locale);
    const layout = await page.evaluate(async () => {
      await document.fonts.ready;
      const hero = document
        .querySelector("main section")
        .getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        top: hero.top,
        width: hero.width,
        height: hero.height,
        viewport: innerHeight,
      };
    });
    assert.equal(layout.overflow, false, locale);
    assert.equal(layout.top, 0, locale);
    assert.equal(layout.width, width, locale);
    assert.ok(layout.height >= layout.viewport, locale);
    assert.equal(
      await page
        .locator("img[data-slide-active=true]")
        .evaluate((el) => getComputedStyle(el).transitionProperty),
      "none",
    );
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument");
    const { nodeId } = await cdp.send("DOM.querySelector", {
      nodeId: root.nodeId,
      selector: "main h1",
    });
    const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
    assert.ok(
      fonts.some(
        ({ familyName, glyphCount, isCustomFont }) =>
          glyphCount > 0 &&
          !/LastResort/i.test(familyName) &&
          isCustomFont === !(locale === "ko" || locale === "ja"),
      ),
      locale,
    );
    await page.close();
  }

  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.goto(app + "/en?tag=a&tag=b");
  const header = page.locator("[data-navbar-tone]");
  assert.equal(await header.getAttribute("data-navbar-tone"), "overlay");
  await page.evaluate(() => window.scrollTo(0, 400));
  await page.locator("[data-navbar-tone=ivory]").waitFor();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("[data-navbar-tone=overlay]").waitFor();

  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.press("Enter");
  const drawer = page.getByRole("dialog", { name: "Menu", exact: true });
  await drawer.waitFor();
  assert.ok(
    await drawer.evaluate((node) => node.contains(document.activeElement)),
  );
  assert.ok(
    await page.evaluate(() => document.body.hasAttribute("data-scroll-locked")),
  );
  await page.keyboard.press("Escape");
  await drawer.waitFor({ state: "hidden" });
  await page.waitForFunction(
    () => document.activeElement.getAttribute("aria-label") === "Menu",
  );

  await page.getByRole("button", { name: "Next image" }).click();
  await page
    .locator("img[data-slide-active=true][src*=hero-mountain]")
    .waitFor();
  await page.getByRole("button", { name: "Play slideshow" }).waitFor();
  await page.getByRole("button", { name: "Previous image" }).click();
  await page.locator("img[data-slide-active=true][src*=hero-coast]").waitFor();
  await page.getByRole("button", { name: "Play slideshow" }).click();
  await page
    .locator("img[data-slide-active=true][src*=hero-mountain]")
    .waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: "Pause slideshow" }).click();

  await page
    .getByRole("heading", { name: "More stays are on the way" })
    .waitFor();
  const destination = page.getByRole("combobox", { name: "Destination" });
  let release;
  delayedSuggestion = new Promise((resolve) => {
    release = resolve;
  });
  await destination.fill("old");
  await page.waitForFunction(
    () =>
      document
        .querySelector("[role=combobox]")
        .getAttribute("aria-expanded") === "true",
  );
  for (
    let attempt = 0;
    !calls.some(
      (call) => call.fromBrowser && call.variables?.input?.search === "old",
    ) && attempt < 70;
    attempt++
  )
    await setTimeout(25);
  assert.ok(
    calls.some(
      (call) =>
        call.fromBrowser &&
        call.locale === "en" &&
        call.variables?.input?.search === "old",
    ),
  );
  await destination.fill("Jap");
  await page.getByRole("option", { name: /Japan/ }).waitFor();
  release();
  delayedSuggestion = undefined;
  assert.equal(
    await page.getByRole("option", { name: /Old fixture/ }).count(),
    0,
  );
  await destination.press("ArrowDown");
  await destination.press("Enter");
  assert.equal(await destination.inputValue(), "Japan");

  const days = (offset) =>
    new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
  await page.getByLabel("Check-in", { exact: true }).fill(days(15));
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page
    .getByRole("alert")
    .filter({ hasText: "both check-in and check-out dates" })
    .waitFor();
  await page.getByLabel("Check-out", { exact: true }).fill(days(18));
  await page.getByLabel("Rooms", { exact: true }).fill("3");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page
    .getByRole("alert")
    .filter({ hasText: "at least one adult" })
    .waitFor();
  await page.getByLabel("Adults", { exact: true }).fill("3");

  await page.getByRole("button", { name: /Change language/ }).press("Enter");
  await page.getByRole("menuitem", { name: "日本語" }).press("Enter");
  await page.waitForURL("**/ja?*");
  assert.equal(await page.locator("html").getAttribute("lang"), "ja");
  assert.equal(
    await page.getByRole("combobox", { name: "旅先" }).inputValue(),
    "Japan",
  );
  assert.equal(
    await page.getByLabel("チェックイン", { exact: true }).inputValue(),
    days(15),
  );
  assert.equal(
    await page.getByLabel("客室", { exact: true }).inputValue(),
    "3",
  );
  const switched = new URL(page.url());
  assert.deepEqual(switched.searchParams.getAll("tag"), ["a", "b"]);
  assert.equal(
    (await page.context().cookies()).find(
      (cookie) => cookie.name === "NEXT_LOCALE",
    )?.value,
    "ja",
  );
  await page.getByRole("combobox", { name: "旅先" }).fill("日本");
  await page.getByRole("option", { name: /日本/ }).waitFor();
  assert.ok(
    calls.some(
      (call) =>
        call.fromBrowser &&
        call.locale === "ja" &&
        call.operation === "GetSearchSuggestions",
    ),
  );
  await page.getByRole("combobox", { name: "旅先" }).press("ArrowDown");
  await page.getByRole("combobox", { name: "旅先" }).press("Enter");
  await page.getByRole("button", { name: "検索", exact: true }).click();
  await page.waitForURL("**/ja/search?*");
  await page
    .getByText("検索条件に合う宿泊先はありません", { exact: true })
    .waitFor();
  assert.ok(
    calls.some(
      (call) =>
        call.locale === "ja" &&
        call.operation === "SearchHotels" &&
        call.variables.input.rooms === 3 &&
        call.variables.input.countrySlug === "japan",
    ),
  );

  publishFixture = true;
  await page.getByLabel("客室", { exact: true }).fill("2");
  await page.getByRole("button", { name: "検索", exact: true }).click();
  await page
    .getByRole("heading", { name: "Fixture hotel", exact: true })
    .waitFor();
  assert.ok(
    calls.some(
      (call) =>
        call.locale === "ja" &&
        call.operation === "SearchHotels" &&
        call.variables.input.rooms === 2,
    ),
  );
  await page.goto(app + "/en");
  await page
    .locator("#featured-hotels")
    .getByRole("heading", { name: "Fixture hotel" })
    .waitFor();
  publishFixture = false;

  for (const [mode, message] of [
    ["empty", "Destinations will appear here when available."],
    ["validation", "Some information is invalid."],
    ["unauthorized", "Sign in to continue."],
    ["forbidden", "You do not have access to this information."],
    ["missing", "We could not find what you requested."],
    ["unavailable", "The service is temporarily unavailable."],
    ["network", "Check your connection and try again."],
  ]) {
    failure = mode;
    await page.goto(app + "/en");
    await page.locator("#destinations").getByText(message).waitFor();
    assert.equal(await page.getByText("mock internal detail").count(), 0);
  }
  failure = undefined;
  await page
    .locator("#destinations")
    .getByRole("button", { name: "Try again" })
    .click();
  await page.getByRole("heading", { name: "Japan", exact: true }).waitFor();
  richFixture = true;
  const browserErrors = [];
  const searchPage = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
  });
  searchPage.on("pageerror", (error) => browserErrors.push(error.message));
  await routeFixtureImages(searchPage);
  const firstUrl = app + "/en/search?countrySlug=japan&pageSize=2&currency=JPY";
  let releaseSearch;
  holdSearch = new Promise((resolve) => {
    releaseSearch = resolve;
  });
  await searchPage.goto(firstUrl, { waitUntil: "commit" });
  await searchPage
    .getByRole("status")
    .filter({ hasText: "Loading hotels" })
    .first()
    .waitFor();
  releaseSearch();
  holdSearch = undefined;
  await searchPage
    .getByRole("heading", { name: "Hotels in Japan", exact: true })
    .waitFor();
  await searchPage
    .getByRole("status")
    .filter({ hasText: "5 results" })
    .waitFor();
  assert.equal(
    await searchPage.getByRole("heading", { name: /^Fixture/ }).count(),
    2,
  );

  await searchPage.getByRole("button", { name: "Next page" }).click();
  await searchPage.waitForURL((url) => url.searchParams.get("page") === "2");
  await searchPage
    .getByRole("heading", { name: "Fixture · Mercure Kyoto Station" })
    .waitFor();
  assert.equal(
    await searchPage
      .getByRole("link", { name: "Fixture · Mercure Kyoto Station" })
      .getAttribute("href"),
    "/en/hotels/mercure-kyoto-station?currency=JPY",
  );
  await searchPage
    .getByText("Hotel photo unavailable", { exact: true })
    .waitFor();
  await searchPage.goBack();
  await searchPage
    .getByRole("heading", { name: "Fixture · Swissôtel Nankai Osaka" })
    .waitFor();
  await searchPage.goForward();
  await searchPage
    .getByRole("heading", { name: "Fixture · Mercure Kyoto Station" })
    .waitFor();

  const filters = searchPage.getByRole("form", { name: "Filters" });
  const beforeEdits = calls.filter(
    (call) => call.operation === "SearchHotels",
  ).length;
  await filters.getByLabel("Hotel name", { exact: true }).fill("Fixture");
  await filters.locator("summary", { hasText: "Destination" }).click();
  await filters.getByLabel("City", { exact: true }).selectOption("tokyo");
  await filters
    .getByRole("checkbox", { name: "Luxury hotels", exact: true })
    .check();
  await filters
    .getByRole("checkbox", { name: "Boutique hotels", exact: true })
    .check();
  await filters.locator("summary", { hasText: "Star classification" }).click();
  await filters.getByRole("checkbox", { name: "5 stars", exact: true }).check();
  await filters.locator("summary", { hasText: "Hotel amenities" }).click();
  await filters
    .getByRole("checkbox", { name: "Free Wi-Fi", exact: true })
    .check();
  await filters.locator("summary", { hasText: "Room amenities" }).click();
  await filters
    .locator("details")
    .filter({
      has: searchPage.locator("summary", { hasText: "Room amenities" }),
    })
    .getByRole("checkbox", { name: "Breakfast", exact: true })
    .check();
  await filters
    .getByLabel("Featured status", { exact: true })
    .selectOption("false");
  await filters.getByLabel("Minimum", { exact: true }).fill("39000");
  await filters.getByLabel("Maximum", { exact: true }).fill("9000");
  await filters
    .getByRole("button", { name: "Apply filters", exact: true })
    .click();
  await filters
    .getByRole("alert")
    .getByText("The minimum price must not exceed the maximum.")
    .waitFor();
  await filters.getByLabel("Minimum", { exact: true }).fill("10000");
  await filters.getByLabel("Maximum", { exact: true }).fill("39000");
  assert.equal(
    calls.filter((call) => call.operation === "SearchHotels").length,
    beforeEdits,
  );
  await filters
    .getByRole("button", { name: "Apply filters", exact: true })
    .click();
  await searchPage.waitForURL(
    (url) => url.searchParams.get("minPrice") === "10000",
  );
  await searchPage.getByRole("heading", { name: "Hotels in Tokyo" }).waitFor();
  assert.equal(new URL(searchPage.url()).searchParams.has("page"), false);
  const lastSearch = () =>
    calls.findLast(
      (call) => !call.fromBrowser && call.operation === "SearchHotels",
    );
  assert.deepEqual(lastSearch().variables.input, {
    adults: 2,
    children: 0,
    rooms: 1,
    countrySlug: "japan",
    citySlug: "tokyo",
    hotelName: "Fixture",
    categoryIds: ["507f1f77bcf86cd799439013", "507f1f77bcf86cd799439015"],
    hotelAmenityIds: ["507f1f77bcf86cd799439016"],
    roomAmenityIds: ["507f1f77bcf86cd799439017"],
    stars: [5],
    featured: false,
    currency: "JPY",
    minPrice: 10000,
    maxPrice: 39000,
    sort: "NEWEST",
    page: 1,
    pageSize: 2,
  });
  await searchPage
    .getByLabel("Sort by", { exact: true })
    .selectOption("PRICE_ASC");
  await searchPage.waitForURL(
    (url) => url.searchParams.get("sort") === "PRICE_ASC",
  );
  await searchPage
    .getByRole("heading", { name: "Fixture · Swissôtel Nankai Osaka" })
    .waitFor();
  assert.equal(lastSearch().variables.input.sort, "PRICE_ASC");
  await searchPage
    .getByRole("button", { name: /Change language/ })
    .press("Enter");
  await searchPage
    .getByRole("menuitem", { name: "Русский", exact: true })
    .press("Enter");
  await searchPage.waitForURL("**/ru/search?*");
  await searchPage.getByRole("heading", { name: /Токио/ }).waitFor();
  assert.equal(lastSearch().locale, "ru");
  assert.equal(
    new URL(searchPage.url()).searchParams.getAll("categoryIds").length,
    2,
  );
  assert.equal(new URL(searchPage.url()).searchParams.get("currency"), "JPY");
  assert.equal(new URL(searchPage.url()).searchParams.get("sort"), "PRICE_ASC");
  await searchPage
    .getByRole("link", { name: "Удалить фильтр «JPY»", exact: true })
    .click();
  await searchPage.waitForURL((url) => !url.searchParams.has("currency"));
  await searchPage.getByRole("heading", { name: /Токио/ }).waitFor();
  assert.equal(new URL(searchPage.url()).searchParams.has("sort"), false);
  assert.equal(new URL(searchPage.url()).searchParams.has("minPrice"), false);
  await searchPage
    .getByRole("link", { name: "Сбросить все фильтры", exact: true })
    .first()
    .click();
  await searchPage.waitForURL("**/ru/search");
  await searchPage
    .getByRole("heading", { name: "Fixture · Swissôtel Nankai Osaka" })
    .waitFor();

  const beforeInvalid = calls.filter(
    (call) => call.operation === "SearchHotels",
  ).length;
  await searchPage.goto(app + "/en/search?minPrice=100&sort=PRICE_ASC");
  await searchPage
    .getByText("Choose a currency to filter or sort by price.", { exact: true })
    .last()
    .waitFor();
  assert.equal(
    calls.filter((call) => call.operation === "SearchHotels").length,
    beforeInvalid,
  );
  await searchPage.goto(app + "/en/search?hotelName=No+match");
  await searchPage
    .getByText("No stays match your search", { exact: true })
    .waitFor();
  failure = "unavailable";
  await searchPage.goto(app + "/en/search");
  await searchPage
    .getByText("Hotel search is temporarily unavailable", { exact: true })
    .waitFor();
  failure = undefined;
  await searchPage
    .getByRole("button", { name: "Try again", exact: true })
    .click();
  await searchPage
    .getByRole("heading", { name: "Fixture · Swissôtel Nankai Osaka" })
    .waitFor();
  assert.deepEqual(browserErrors, []);
  await searchPage.close();

  const viewports = [
    ["mobile", 375, 812],
    ["tablet", 768, 1024],
    ["desktop", 1440, 960],
  ];
  for (const [name, width, height] of viewports) {
    const view = await browser.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    let unauthorizedRequests = 0;
    view.on("request", (request) => {
      if (request.url().includes("other.example")) unauthorizedRequests++;
    });
    await routeFixtureImages(view);
    const destination =
      "destination=Japan&countrySlug=japan&currency=JPY&pageSize=4&checkIn=" +
      days(15) +
      "&checkOut=" +
      days(18);
    await view.goto(app + "/en/search?" + destination);
    await view
      .getByRole("heading", { name: "Hotels in Japan", exact: true })
      .waitFor();
    await view
      .getByText("Demo offer · simulated availability", { exact: true })
      .first()
      .waitFor();
    await view
      .getByText("estimated stay total", { exact: true })
      .first()
      .waitFor();
    await view
      .getByText("price unavailable", { exact: false })
      .first()
      .waitFor();
    const image = (label) => view.getByAltText(label, { exact: true });
    await image(
      "Fixture · Swissôtel Nankai Osaka cover",
    ).scrollIntoViewIfNeeded();
    await image("Fixture · Fairmont Tokyo cover").scrollIntoViewIfNeeded();
    for (const label of [
      "Fixture · Swissôtel Nankai Osaka cover",
      "Fixture · Fairmont Tokyo cover",
    ]) {
      await image(label).evaluate((node) => node.decode());
    }
    await view
      .getByRole("heading", { name: "Fixture · Missing cover" })
      .scrollIntoViewIfNeeded();
    await view
      .getByText("Hotel photo unavailable", { exact: true })
      .first()
      .waitFor();
    assert.equal(unauthorizedRequests, 0);
    assert.equal(
      await view.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
      name,
    );
    assert.equal(
      await view.locator("[data-navbar-tone]").getAttribute("data-navbar-tone"),
      "ivory",
    );
    if (width < 1024) {
      const trigger = view.getByRole("button", {
        name: "Filters",
        exact: true,
      });
      await trigger.press("Enter");
      const dialog = view.getByRole("dialog", { name: "Filters", exact: true });
      await dialog.waitFor();
      assert.ok(
        await dialog.evaluate((element) =>
          element.contains(document.activeElement),
        ),
      );
      await view.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await trigger.evaluate((element) => {
        if (document.activeElement !== element)
          throw new Error("Drawer did not restore focus");
      });
    }
    await view.evaluate(async () => {
      await document.fonts.ready;
      for (const image of document.querySelectorAll("main article img"))
        image.loading = "eager";
      window.scrollTo(0, 0);
    });
    if (screenshotDir) {
      await view.addStyleTag({ content: "nextjs-portal { display: none }" });
      await view.evaluate(() => document.activeElement?.blur());
      await view.screenshot({
        path: screenshotDir + "/fixture-" + name + ".png",
        fullPage: true,
        animations: "disabled",
      });
    }
    for (const locale of ["uz", "ko", "ru", "ja"]) {
      await view.goto(app + "/" + locale + "/search?" + destination);
      await view
        .getByRole("heading", {
          name: "Fixture · Swissôtel Nankai Osaka",
          exact: true,
        })
        .waitFor();
      const number = new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "JPY",
      }).format(26800);
      await view.getByText(number, { exact: true }).first().waitFor();
      assert.equal(
        await view.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
        locale + " " + width,
      );
    }
    await view.close();
  }
  await exerciseHotelDetails({
    browser,
    app,
    calls,
    days,
    fixture: detailFixture,
    setFailure: (value) => {
      failure = value;
    },
    setFeatured: (value) => {
      featureProperty = value;
    },
  });
  richFixture = false;
  await page.goto(app + "/en/search");
  await page.getByText("No published stays found", { exact: true }).waitFor();
  console.log(
    "Passed five locale SSR and font checks, three viewport widths, scroll and drawer behavior, slideshow and reduced motion, stale-suggestion rejection, localized search and URL persistence, advanced filters, demo pricing, licensed media and fallbacks, pagination, browser history, all responsive search widths, and error recovery.",
  );
} catch (error) {
  console.error(log);
  throw error;
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    try {
      process.kill(-server.pid, "SIGTERM");
    } catch (error) {
      if (error.code !== "ESRCH") throw error;
    }
    await exited;
  }
  fixture.closeAllConnections();
  fixture.close();
}
