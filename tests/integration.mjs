import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { setTimeout } from "node:timers/promises";
import { buildSchema, graphql } from "graphql";
import { chromium } from "playwright-core";
import { supportedLocales } from "../src/i18n/locales.ts";

const app = "http://127.0.0.1:7016";
const catalogs = {
  en: ["Japan", "Boutique hotels"],
  uz: ["Yaponiya", "Butik mehmonxonalar"],
  ko: ["일본", "부티크 호텔"],
  ru: ["Япония", "Бутик-отели"],
  ja: ["日本", "ブティックホテル"],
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
let slowEnglishBrowser;
const fixture = createServer(async (request, response) => {
  response.setHeader("Access-Control-Allow-Origin", app);
  response.setHeader(
    "Access-Control-Allow-Headers",
    "accept-language, content-type",
  );
  response.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  response.setHeader("Content-Type", "application/json");
  if (request.method === "OPTIONS") {
    response.writeHead(204).end();
    return;
  }
  if (request.method !== "POST" || request.url !== "/graphql") {
    response.writeHead(404).end();
    return;
  }

  try {
    let body = "";
    for await (const chunk of request) body += chunk;
    const input = JSON.parse(body);
    const locale = request.headers["accept-language"];
    const fromBrowser = request.headers.origin === app;
    calls.push({ locale, fromBrowser, operation: input.operationName });
    assert.equal(request.headers.authorization, undefined);
    assert.equal(request.headers.cookie, undefined);
    assert.ok(supportedLocales.includes(locale));
    assert.ok(
      input.query.trim().startsWith("query ") &&
        !input.query.includes("mutation "),
    );

    if (fromBrowser && locale === "en" && slowEnglishBrowser)
      await slowEnglishBrowser;
    if (failure === "network") return response.destroy();
    if (failure === "unavailable") return response.writeHead(503).end("{}");
    const code = applicationErrors[failure];
    if (code) {
      return response.end(
        JSON.stringify({
          errors: [
            {
              message: "mock internal detail",
              extensions: { code },
            },
          ],
        }),
      );
    }

    const [countryName, categoryName] = catalogs[locale];
    const page = (items) => ({
      items,
      page: 1,
      pageSize: 6,
      total: items.length,
    });
    const result = await graphql({
      schema,
      source: input.query,
      operationName: input.operationName,
      variableValues: input.variables,
      rootValue: {
        getCountries: page(
          failure === "empty"
            ? []
            : [
                {
                  _id: "same-country",
                  countryCode: "JP",
                  countryCurrency: "JPY",
                  countryFeatured: true,
                  countryName,
                  countrySlug: "japan",
                },
              ],
        ),
        getCategories: page(
          failure === "empty"
            ? []
            : [
                {
                  _id: "same-category",
                  categoryName,
                  categoryOrder: 1,
                  categorySlug: "boutique",
                },
              ],
        ),
        getHotels: page([]),
      },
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
        ["GetCountries", "GetCategories"].every((operation) =>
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

  const listing = await fetch(graphQL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept-Language": "en" },
    body: JSON.stringify({
      operationName: "GetHotels",
      query: "query GetHotels { getHotels { items { _id } total } }",
    }),
  });
  assert.deepEqual((await listing.json()).data.getHotels, {
    items: [],
    total: 0,
  });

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
    const page = await browser.newPage({ viewport: { width, height: 950 } });
    await page.goto(`${app}/${locale}`);
    await page.getByText(catalogs[locale][0], { exact: true }).waitFor();
    assert.equal(await page.locator("html").getAttribute("lang"), locale);
    const overflow = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.documentElement.scrollWidth > innerWidth;
    });
    assert.equal(overflow, false, locale);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument");
    const { nodeId } = await cdp.send("DOM.querySelector", {
      nodeId: root.nodeId,
      selector: "#catalog-heading",
    });
    const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
    assert.ok(
      fonts.some(
        ({ familyName, glyphCount }) =>
          glyphCount > 0 && !/LastResort/i.test(familyName),
      ),
      locale,
    );
    assert.ok(
      fonts.some(
        ({ isCustomFont, glyphCount }) =>
          glyphCount > 0 &&
          isCustomFont === !(locale === "ko" || locale === "ja"),
      ),
      locale,
    );
    await page.close();
  }

  const switcher = await browser.newPage({ locale: "en-US" });
  await switcher.goto(app + "/en?tag=a&tag=b&stay=two%20rooms");
  await switcher.getByText("Japan", { exact: true }).waitFor();
  await switcher.getByRole("button", { name: "Refresh catalog" }).click();
  await switcher.waitForFunction(
    () => !document.querySelector("button[aria-busy=true]"),
  );
  assert.ok(
    calls.some(({ locale, fromBrowser }) => fromBrowser && locale === "en"),
  );

  let unblock;
  slowEnglishBrowser = new Promise((resolve) => {
    unblock = resolve;
  });
  const pendingCalls = calls.length;
  await switcher.getByRole("button", { name: "Refresh catalog" }).click();
  for (
    let attempt = 0;
    calls.length === pendingCalls && attempt < 50;
    attempt++
  )
    await setTimeout(20);
  assert.ok(
    calls
      .slice(pendingCalls)
      .some(({ locale, fromBrowser }) => fromBrowser && locale === "en"),
  );
  assert.equal(
    await switcher
      .getByRole("button", { name: "Refresh catalog" })
      .getAttribute("aria-busy"),
    "true",
  );
  const trigger = switcher.getByRole("button", { name: /Change language/ });
  await trigger.focus();
  await trigger.press("Enter");
  const japanese = switcher.getByRole("menuitem", { name: "日本語" });
  await japanese.press("Enter");
  await switcher.waitForURL("**/ja?*");
  await switcher.getByText("日本", { exact: true }).waitFor();
  unblock();
  slowEnglishBrowser = undefined;
  const switched = new URL(switcher.url());
  assert.deepEqual(switched.searchParams.getAll("tag"), ["a", "b"]);
  assert.equal(switched.searchParams.get("stay"), "two rooms");
  assert.equal(await switcher.locator("html").getAttribute("lang"), "ja");
  assert.equal(await switcher.getByText("Japan", { exact: true }).count(), 0);
  await switcher.getByRole("button", { name: "カタログを更新" }).click();
  await switcher.waitForFunction(
    () => !document.querySelector("button[aria-busy=true]"),
  );
  assert.ok(
    calls.some(({ locale, fromBrowser }) => fromBrowser && locale === "ja"),
  );
  assert.equal(
    (await switcher.context().cookies()).find(
      ({ name }) => name === "NEXT_LOCALE",
    )?.value,
    "ja",
  );
  await switcher.goto(app);
  assert.equal(new URL(switcher.url()).pathname, "/ja");

  const failed = await browser.newPage();
  for (const [mode, visible] of [
    ["empty", "Nothing to show yet"],
    ["validation", "Some information is invalid."],
    ["unauthorized", "Sign in to continue."],
    ["forbidden", "You do not have access to this information."],
    ["missing", "We could not find what you requested."],
    ["unavailable", "The service is temporarily unavailable."],
    ["network", "Check your connection and try again."],
  ]) {
    failure = mode;
    await failed.goto(app + "/en");
    await failed
      .getByText(visible, { exact: mode === "empty" })
      .first()
      .waitFor();
    assert.equal(await failed.getByText("mock internal detail").count(), 0);
  }

  failure = undefined;
  await failed.getByRole("button", { name: "Try again" }).click();
  await failed.getByText("Japan", { exact: true }).waitFor();
  console.log(
    "Passed locale redirects, five concurrent SSR languages, viewport and font checks, keyboard language switching, repeated search parameters, per-locale browser requests, empty results, and recoverable errors.",
  );
} catch (error) {
  console.error(log);
  throw error;
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    try {
      process.kill(-server.pid, "SIGTERM");
    } catch (cause) {
      if (cause.code !== "ESRCH") throw cause;
    }
    await exited;
  }
  fixture.closeAllConnections();
  fixture.close();
}
