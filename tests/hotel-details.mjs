import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { GraphQLError } from "graphql";
import {
  checkoutSelection,
  readStay,
  validateRoomStay,
} from "../src/features/hotel-details/stay-selection.ts";
import dictionaries from "../messages/en.json" with { type: "json" };
import uz from "../messages/uz.json" with { type: "json" };
import ko from "../messages/ko.json" with { type: "json" };
import ru from "../messages/ru.json" with { type: "json" };
import ja from "../messages/ja.json" with { type: "json" };

const labels = { en: dictionaries, uz, ko, ru, ja };
const slug = "fairmont-tokyo";
const single = "swissotel-nankai-osaka";
const name = "Fixture · Fairmont Tokyo";
const roomName = "Fixture · King room";
const secondRoom = "Fixture · Twin room";
const externalPhotos = [
  [
    "8/8f/Fairmont_Tokyo_03.jpg",
    "Fairmont Tokyo exterior",
    "BOOKNEST_FIXTURE_EXTERNAL_IMAGE",
  ],
  [
    "b/b6/Fairmont_Tokyo_lobby.jpg",
    "Fairmont Tokyo lobby",
    "BOOKNEST_FIXTURE_LOBBY_IMAGE",
  ],
  [
    "2/2c/Fairmont_Tokyo_dining_cafe.jpg",
    "Fairmont Tokyo dining café",
    "BOOKNEST_FIXTURE_CAFE_IMAGE",
  ],
].map(([path, alt, variable]) => ({
  url: "https://upload.wikimedia.org/wikipedia/commons/" + path,
  alt,
  variable,
}));
const active = "ACTIVE";
const listedNightly = 26800;
const total = 166123;
const revisedTotal = 177456;

function photo(url, alt, index) {
  return { url, alt, isCover: index === 0, sortOrder: index };
}

export function createHotelDetailsFixture(localCover) {
  const fixture = {
    offerError: false,
    quote: "current",
    delay: undefined,
    responses: [],
  };

  fixture.root = (catalog, locale) => {
    const hotel = {
      ...catalog.hotel,
      hotelName: name,
      hotelSlug: slug,
      hotelStatus: active,
      hotelStars: 5,
      hotelTimezone: "Asia/Tokyo",
      hotelDescription: `Isolated ${locale} property example for integration testing.`,
      hotelAddress: "1-1 Shibaura, Minato City, Tokyo",
      hotelLocation: { type: "Point", coordinates: [139.7562, 35.6433] },
      hotelCheckIn: "15:00",
      hotelCheckOut: "12:00",
      hotelWebsite:
        "https://www.fairmont.com/en/hotels/tokyo/fairmont-tokyo.html",
      hotelAmenities: catalog.amenities.map((item) => item._id),
      hotelImages: [
        ...externalPhotos.map(({ url, alt }, index) => photo(url, alt, index)),
        photo(
          "https://other.example/unreviewed.jpg",
          "Unreviewed photograph",
          3,
        ),
      ],
      hotelPolicies: { cancellationPolicy: "Fixture policy. See offer terms." },
    };
    const related = {
      ...hotel,
      _id: "507f1f77bcf86cd799439040",
      hotelName: "Fixture · Swissôtel Nankai Osaka",
      hotelSlug: single,
      hotelImages: [photo(localCover, "Swissôtel Nankai Osaka exterior", 0)],
    };
    const draft = {
      ...hotel,
      _id: "507f1f77bcf86cd799439041",
      hotelName: "Private draft fixture",
      hotelSlug: "unpublished-fixture",
      hotelStatus: "DRAFT",
    };
    const room = {
      _id: "507f1f77bcf86cd799439042",
      roomTypeName: roomName,
      roomTypeSlug: "fixture-king",
      roomStatus: active,
      roomDescription: `Isolated ${locale} room example. Inventory and price are simulated.`,
      roomSize: 42,
      roomBeds: [{ bedType: "KING", quantity: 1 }],
      roomMaxAdults: 2,
      roomMaxChildren: 1,
      roomMaxGuests: 3,
      roomAmenities: [catalog.amenities[1]._id],
      roomImages: [
        photo(externalPhotos[0].url, "Unreviewed room photograph", 0),
      ],
      roomBasePrice: listedNightly,
      roomCurrency: "JPY",
      roomCurrencyMinorUnits: 0,
      isDemo: true,
    };
    const roomTypes = [
      room,
      {
        ...room,
        _id: "507f1f77bcf86cd799439043",
        roomTypeName: secondRoom,
        roomTypeSlug: "fixture-twin",
        roomBeds: [{ bedType: "TWIN", quantity: 2 }],
        roomSize: 36,
        roomImages: [],
      },
    ];
    const page = (items) => ({
      items,
      page: 1,
      pageSize: 20,
      total: items.length,
    });
    const nights = ({ checkIn, checkOut }) =>
      (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000;
    function canOffer(input) {
      return (
        input.hotelSlug === slug &&
        input.adults <= input.rooms * 2 &&
        input.children <= input.rooms &&
        input.adults + input.children <= input.rooms * 3 &&
        (!input.currency || input.currency === "JPY")
      );
    }
    return {
      getHotel: ({ slug: requested }) => {
        if (requested === slug) return hotel;
        if (requested === single) return related;
        if (requested === draft.hotelSlug) return draft;
        if (requested === "inaccessible-fixture") {
          throw new GraphQLError("Private fixture error", {
            extensions: { code: "FORBIDDEN" },
          });
        }
        throw new GraphQLError("Private fixture error", {
          extensions: { code: "NOT_FOUND" },
        });
      },
      getHotelsByCity: () => page([hotel, related, draft]),
      getRoomTypesByHotel: ({ hotelSlug }) =>
        page(hotelSlug === slug ? roomTypes : []),
      getAvailableRoomTypes: ({ input }) => {
        if (fixture.offerError) {
          throw new GraphQLError("Private fixture error", {
            extensions: { code: "SERVICE_UNAVAILABLE" },
          });
        }
        return page(
          canOffer(input)
            ? roomTypes.map((roomType) => ({
                roomType,
                nightlyPrice: listedNightly,
                currency: "JPY",
                currencyMinorUnits: 0,
                rooms: input.rooms,
                nights: nights(input),
                estimatedTotalPrice: total,
                roomAmenities: [catalog.amenities[1]],
              }))
            : [],
        );
      },
      checkRoomAvailability: async ({ input }) => {
        const mode = fixture.quote;
        if (mode === "delay" && input.roomTypeSlug === "fixture-king")
          await fixture.delay;
        if (mode === "error") throw new GraphQLError("Private fixture error");
        const available = mode !== "unavailable" && canOffer(input);
        fixture.responses.push(input.roomTypeSlug);
        return {
          available,
          checkIn: input.checkIn,
          checkOut: input.checkOut,
          currency: "JPY",
          rooms: input.rooms,
          nights: nights(input),
          isDemo: true,
          nightlyPrice: available
            ? listedNightly + (mode === "changed" ? 700 : 0)
            : null,
          estimatedTotalPrice: available
            ? mode === "changed"
              ? revisedTotal
              : total
            : null,
        };
      },
    };
  };

  return fixture;
}

async function routePhotos(page, strict) {
  const photos = new Map();
  for (const { url, variable } of externalPhotos) {
    const path = process.env[variable];
    if (strict)
      assert.ok(
        path,
        `Set ${variable} to the exact approved photo for screenshots`,
      );
    photos.set(url, {
      body: await readFile(
        path ??
          new URL(
            "../public/images/booknest/stay-luxury.webp",
            import.meta.url,
          ),
      ),
      contentType: path ? "image/jpeg" : "image/webp",
    });
    await page.route(url, (route) => route.fulfill(photos.get(url)));
  }
  await page.route("**/_next/image?**", (route) => {
    const photo = photos.get(
      new URL(route.request().url()).searchParams.get("url"),
    );
    return photo ? route.fulfill(photo) : route.continue();
  });
}

const yen = (value, locale = "en") =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "JPY" }).format(
    value,
  );

function moneyIn(scope, value, locale) {
  return scope.getByText(yen(value, locale), { exact: true }).first();
}

const viewports = [
  [375, 812],
  [768, 1024],
  [1440, 960],
];

export async function exerciseHotelDetails({
  browser,
  app,
  fixture,
  calls,
  days,
  setFailure,
  setFeatured,
}) {
  const checkIn = days(15);
  const checkOut = days(18);
  const query = new URLSearchParams({
    checkIn,
    checkOut,
    adults: "3",
    children: "1",
    rooms: "2",
  });
  const property = (locale = "en", queryString = query) =>
    app +
    "/" +
    locale +
    "/hotels/" +
    slug +
    (queryString ? "?" + queryString : "");
  const selection = {
    hotelSlug: slug,
    roomTypeSlug: "fixture-king",
    checkIn,
    checkOut,
    adults: 3,
    children: 1,
    rooms: 2,
  };
  const quote = {
    available: true,
    checkIn,
    checkOut,
    rooms: 2,
    nights: 3,
    currency: "JPY",
    nightlyPrice: listedNightly,
    estimatedTotalPrice: total,
    isDemo: true,
  };
  assert.equal(
    checkoutSelection(selection, quote, "Asia/Tokyo").estimatedTotalPrice,
    total,
  );
  for (const badQuote of [
    { checkOut: checkIn },
    { rooms: 1 },
    { nights: 2 },
    { nightlyPrice: 1.1 },
    { currency: "ZZZ" },
  ])
    assert.equal(
      checkoutSelection(selection, { ...quote, ...badQuote }, "Asia/Tokyo"),
      undefined,
    );
  assert.equal(readStay({ rooms: ["1", "2"] }).malformed, true);
  const boundary = Date.UTC(2027, 0, 1, 18);
  const acrossMidnight = readStay({
    checkIn: "2027-01-01",
    checkOut: "2027-01-03",
  }).draft;
  assert.equal(
    validateRoomStay(acrossMidnight, "Asia/Tokyo", boundary),
    "pastDate",
  );
  assert.equal(
    validateRoomStay(acrossMidnight, "America/Los_Angeles", boundary),
    null,
  );

  const folder = process.env.BOOKNEST_DETAIL_SCREENSHOT_DIR;
  if (folder) await mkdir(folder, { recursive: true });
  const errors = [];
  const monitor = (page) => {
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (entry) => {
      if (/hydration|did not match/i.test(entry.text()))
        errors.push(entry.text());
    });
    page.on("request", (request) => {
      if (request.url().includes("other.example"))
        errors.push("Unreviewed image requested");
    });
  };
  async function capture(page, filename, fullPage = false) {
    if (!folder) return;
    await page.evaluate(async (decodeImages) => {
      await document.fonts.ready;
      if (decodeImages) {
        const images = [...document.querySelectorAll("main img")].filter(
          (image) => image.getClientRects().length,
        );
        await Promise.allSettled(
          images.map((image) => {
            image.loading = "eager";
            return image.decode();
          }),
        );
      }
    }, fullPage);
    await page.addStyleTag({ content: "nextjs-portal { display: none }" });
    await page.screenshot({
      path: join(folder, filename + ".png"),
      fullPage,
      animations: "disabled",
    });
  }

  const nav = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
  });
  monitor(nav);
  await routePhotos(nav, false);
  setFeatured(true);
  await nav.goto(app + "/en", { waitUntil: "networkidle" });
  for (const [field, value] of query)
    await nav.locator(`main form [name="${field}"]`).first().fill(value);
  await nav.waitForURL((url) => url.searchParams.get("rooms") === "2");
  const featured = nav.locator("#featured-hotels").getByRole("link", { name });
  await featured.waitFor();
  await featured.click();
  await nav.waitForURL(
    (url) =>
      url.pathname === "/en/hotels/" + slug &&
      url.searchParams.get("checkIn") === checkIn,
  );
  for (const [field, value] of query)
    assert.equal(new URL(nav.url()).searchParams.get(field), value);
  setFeatured(false);
  await nav.goto(app + "/en/search?" + query + "&currency=JPY");
  await nav.getByRole("link", { name, exact: true }).click();
  await nav.waitForURL((url) => url.pathname === "/en/hotels/" + slug);
  for (const [field, value] of query)
    assert.equal(new URL(nav.url()).searchParams.get(field), value);
  assert.equal(new URL(nav.url()).searchParams.get("currency"), "JPY");
  await nav.getByRole("button", { name: /Change language/ }).press("Enter");
  await nav.getByRole("menuitem", { name: "日本語" }).press("Enter");
  await nav.waitForURL("**/ja/hotels/" + slug + "?*");
  assert.equal(new URL(nav.url()).searchParams.get("rooms"), "2");
  assert.equal(new URL(nav.url()).searchParams.get("currency"), "JPY");

  for (const locale of Object.keys(labels)) {
    const { Property: t } = labels[locale];
    await nav.goto(property(locale));
    await nav.getByRole("heading", { name, exact: true }).waitFor();
    await nav
      .getByRole("heading", { name: t.roomsTitle, exact: true })
      .waitFor();
    await nav.getByText(t.demoLabel, { exact: true }).first().waitFor();
    const localizedPrice = await nav.evaluate(
      ({ value, locale }) =>
        new Intl.NumberFormat(locale, {
          style: "currency",
          currency: "JPY",
        }).format(value),
      { value: listedNightly, locale },
    );
    await nav
      .locator("#rooms")
      .getByText(localizedPrice, { exact: true })
      .first()
      .waitFor({ timeout: 8000 })
      .catch(async (error) => {
        console.error(await nav.locator("#rooms").innerText());
        throw error;
      });
    assert.equal(await nav.locator("html").getAttribute("lang"), locale);
    assert.equal(await nav.title(), name + " · BookNest");
    assert.ok(
      calls.some(
        (call) =>
          call.locale === locale &&
          call.operation === "GetHotelDetails" &&
          !call.fromBrowser,
      ),
    );
    assert.ok(
      calls.some(
        (call) =>
          call.locale === locale &&
          call.operation === "GetPropertyOffers" &&
          call.fromBrowser &&
          call.variables.input.hotelSlug === slug,
      ),
    );
  }

  for (const missing of [
    "missing-fixture",
    "unpublished-fixture",
    "inaccessible-fixture",
    "invalid_slug",
  ]) {
    const response = await nav.goto(app + "/en/hotels/" + missing);
    assert.equal(response.status(), 404, missing);
    await nav.getByRole("heading", { name: "Hotel unavailable" }).waitFor();
    assert.equal(
      await nav.getByText(/Private (draft fixture|fixture error)/).count(),
      0,
    );
  }
  setFailure("unavailable");
  await nav.goto(property("en", ""));
  await nav
    .getByText("Hotel details are temporarily unavailable", { exact: true })
    .waitFor();
  setFailure(undefined);
  await nav.getByRole("button", { name: "Try again", exact: true }).click();
  await nav.getByRole("heading", { name, exact: true }).waitFor();
  const form = nav.getByRole("form", { name: "Stay dates and guests" });
  const submit = form.getByRole("button", { name: "Check availability" });
  await nav
    .getByText("Choose dates to check availability", { exact: true })
    .first()
    .waitFor();
  assert.equal(
    await nav.getByRole("button", { name: "Select " + roomName }).count(),
    0,
  );
  assert.equal(await nav.getByAltText("Unreviewed room photograph").count(), 0);
  const countOffers = () =>
    calls.filter((call) => call.operation === "GetPropertyOffers").length;
  const before = countOffers();
  await form.locator('[name="checkIn"]').fill(checkIn);
  await submit.click();
  await form.getByRole("alert").waitFor();
  await form.locator('[name="checkOut"]').fill(days(46));
  await submit.click();
  await form.getByRole("alert").getByText(/30/).waitFor();
  await form.locator('[name="checkOut"]').fill(checkOut);
  await form.locator('[name="adults"]').fill("1");
  await form.locator('[name="rooms"]').fill("2");
  await submit.click();
  await form.getByRole("alert").waitFor();
  assert.equal(countOffers(), before);
  await form.locator('[name="adults"]').fill("5");
  await submit.click();
  await nav
    .getByText("No rooms available for this stay", { exact: true })
    .waitFor();
  await form.locator('[name="adults"]').fill("3");
  await form.locator('[name="children"]').fill("1");
  fixture.offerError = true;
  await submit.click();
  await nav
    .getByText("Room information is temporarily unavailable", { exact: true })
    .waitFor();
  fixture.offerError = false;
  await nav.getByRole("button", { name: "Try again", exact: true }).click();
  const selectKing = nav.getByRole("button", { name: "Select " + roomName });
  await selectKing.waitFor();
  fixture.quote = "unavailable";
  await selectKing.click();
  await nav
    .getByRole("alert")
    .getByText("This room type is no longer available for your stay.")
    .waitFor();
  fixture.quote = "error";
  await selectKing.click();
  await nav
    .getByRole("alert")
    .getByText(/The offer could not be verified/)
    .waitFor();
  fixture.quote = "changed";
  await selectKing.click();
  const desktopSummary = nav.getByRole("complementary", {
    name: "Stay summary",
  });
  await moneyIn(desktopSummary, revisedTotal).waitFor();
  await desktopSummary
    .getByRole("button", { name: "Accept updated estimate" })
    .click();
  await desktopSummary.getByText(/Selection checked/).waitFor();
  await form.locator('[name="children"]').fill("0");
  await nav
    .getByText("Check availability to see rooms for these dates and guests.")
    .waitFor();
  assert.equal(await moneyIn(desktopSummary, revisedTotal).count(), 0);
  await form.locator('[name="children"]').fill("1");
  fixture.quote = "delay";
  const completed = fixture.responses.length;
  let release;
  fixture.delay = new Promise((resolve) => {
    release = resolve;
  });
  const oldQuote = nav.waitForRequest(
    (request) =>
      request.method() === "POST" &&
      request.postDataJSON()?.operationName === "CheckRoomAvailability",
  );
  await selectKing.click();
  await oldQuote;
  await nav.getByRole("button", { name: "Select " + secondRoom }).click();
  await desktopSummary.getByText(secondRoom, { exact: true }).waitFor();
  release();
  for (
    let attempt = 0;
    fixture.responses.length < completed + 2 && attempt < 100;
    attempt++
  )
    await setTimeout(10);
  assert.deepEqual(fixture.responses.slice(completed), [
    "fixture-twin",
    "fixture-king",
  ]);
  assert.equal(
    await desktopSummary.getByText(roomName, { exact: true }).count(),
    0,
  );
  fixture.quote = "current";

  await nav.goto(app + "/en/hotels/" + single);
  await nav.getByRole("button", { name: "View photo", exact: true }).click();
  const singleDialog = nav.getByRole("dialog");
  await singleDialog
    .getByText("Photo 1 of 1", { exact: true })
    .first()
    .waitFor();
  assert.equal(
    await singleDialog.getByRole("button", { name: "Next photo" }).count(),
    0,
  );
  await singleDialog
    .getByRole("img", { name: "Swissôtel Nankai Osaka exterior" })
    .evaluate((image) => image.decode());
  await nav.close();

  for (const [width, height] of viewports) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
      hasTouch: width < 1024,
    });
    monitor(page);
    await routePhotos(page, Boolean(folder));
    await page.goto(property());
    await page.getByRole("heading", { name, exact: true }).waitFor();
    assert.equal(
      await page
        .getByRole("link", { name: "Official website" })
        .getAttribute("href"),
      "https://www.fairmont.com/en/hotels/tokyo/fairmont-tokyo.html",
    );
    assert.match(
      await page
        .getByRole("link", { name: "View on map" })
        .getAttribute("href"),
      /35\.6433.*139\.7562/,
    );
    await page
      .getByRole("link", {
        name: "Fixture · Swissôtel Nankai Osaka",
        exact: true,
      })
      .waitFor();
    assert.equal(await page.getByText("Private draft fixture").count(), 0);
    assert.equal(
      await page.getByRole("img", { name: "Fairmont Tokyo lobby" }).isVisible(),
      width >= 640,
    );
    await page
      .getByRole("img", { name: "Fairmont Tokyo exterior" })
      .evaluate((image) => image.decode());
    await page.getByRole("button", { name: "Select " + roomName }).waitFor();
    await capture(page, "property-fixture-" + width, true);
    const viewerTrigger = page.getByRole("button", {
      name: "View all 3 photos",
    });
    await viewerTrigger.press("Enter");
    const viewer = page.getByRole("dialog", { name });
    await viewer.waitFor();
    assert.ok(
      await viewer.evaluate((node) => node.contains(document.activeElement)),
    );
    await page.keyboard.press("ArrowRight");
    await viewer.getByText("Photo 2 of 3", { exact: true }).first().waitFor();
    await viewer
      .getByRole("img", { name: "Fairmont Tokyo lobby" })
      .evaluate((image) => image.decode());
    await viewer.getByRole("link", { name: "CC0", exact: true }).waitFor();
    if (width < 1024) {
      const bounds = await viewer.getByRole("img").boundingBox();
      assert.ok(bounds);
      const session = await page.context().newCDPSession(page);
      const y = bounds.y + bounds.height * 0.5;
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: bounds.x + bounds.width * 0.8, y }],
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: bounds.x + bounds.width * 0.3, y }],
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await session.detach();
    } else await viewer.getByRole("button", { name: "Next photo" }).click();
    await viewer.getByText("Photo 3 of 3", { exact: true }).first().waitFor();
    await viewer.getByRole("button", { name: "Previous photo" }).click();
    await viewer.getByText("Photo 2 of 3", { exact: true }).first().waitFor();
    await page.keyboard.press("Escape");
    await viewer.waitFor({ state: "hidden" });
    await viewerTrigger.and(page.locator(":focus")).waitFor();
    const detailTrigger = page.getByRole("button", {
      name: "Details for " + roomName,
    });
    await detailTrigger.press("Enter");
    const roomDialog = page.getByRole("dialog", { name: roomName });
    await roomDialog.getByText("1 king bed").waitFor();
    await roomDialog.getByText("Breakfast").waitFor();
    await page.keyboard.press("Escape");
    await roomDialog.waitFor({ state: "hidden" });
    await detailTrigger.and(page.locator(":focus")).waitFor();
    await page.getByRole("button", { name: "Select " + roomName }).click();
    const summary =
      width < 1024
        ? page.getByRole("dialog", { name: "Stay summary" })
        : page.getByRole("complementary", { name: "Stay summary" });
    if (width < 1024) {
      await page.getByRole("button", { name: "View summary" }).waitFor();
      await capture(page, "room-selection-" + width);
      await page.getByRole("button", { name: "View summary" }).click();
    }
    await moneyIn(summary, total).waitFor();
    await summary.getByText("3 nights", { exact: true }).waitFor();
    await summary.getByText("3 adults · 1 child", { exact: true }).waitFor();
    await summary.getByText("JPY", { exact: true }).waitFor();
    await summary
      .getByText(/does not represent an actual hotel reservation/)
      .waitFor();
    await capture(
      page,
      width < 1024 ? "room-summary-" + width : "room-selection-" + width,
    );
    assert.equal(
      await page.getByRole("button", { name: /book now/i }).count(),
      0,
    );
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    if (width < 1024) await page.keyboard.press("Escape");
    await page.close();
  }
  assert.ok(
    calls.some(
      (call) =>
        call.operation === "CheckRoomAvailability" &&
        call.variables.input.rooms === 2 &&
        call.variables.input.children === 1,
    ),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Passed hotel route visibility, itinerary navigation, gallery keyboard and swipe, five locales, live offer rechecks, capacity, stale responses, verified totals, demo disclosure, and all three responsive widths.",
  );
}
