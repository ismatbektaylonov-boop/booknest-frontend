import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { setTimeout } from "node:timers/promises";
import { buildSchema, graphql } from "graphql";
import { chromium } from "playwright-core";
import {
  initialSearch,
  searchInput,
  validateSearch,
  writeSearch,
} from "../src/features/hotel-search/search-params.ts";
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
  return { country, city, category, hotel };
}

const fixture = createServer(async (request, response) => {
  response.setHeader("Access-Control-Allow-Origin", app);
  response.setHeader(
    "Access-Control-Allow-Headers",
    "accept-language, content-type",
  );
  response.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  response.setHeader("Content-Type", "application/json");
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

    const { country, city, category, hotel } = makeCatalog(locale);
    const rootValue = {
      getFeaturedCountries: pageOf(failure === "empty" ? [] : [country]),
      getFeaturedCities: pageOf(failure === "empty" ? [] : [city]),
      getCategories: pageOf(failure === "empty" ? [] : [category]),
      getFeaturedHotels: pageOf(publishFixture ? [hotel] : []),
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
      searchHotels: {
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
  console.log(
    "Passed five locale SSR and font checks, three viewport widths, scroll and drawer behavior, slideshow and reduced motion, stale-suggestion rejection, localized search and URL persistence, real-schema inventory fixtures, and error recovery.",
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
