import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createTranslator } from "next-intl";
import { defaultLocale, supportedLocales } from "../src/i18n/locales.ts";

const directory = new URL("../messages/", import.meta.url);
const files = (await readdir(directory)).filter((file) =>
  file.endsWith(".json"),
);
assert.deepEqual(
  files.sort(),
  supportedLocales.map((locale) => locale + ".json").sort(),
);

function keys(messages, prefix = "") {
  assert.ok(
    messages && typeof messages === "object" && !Array.isArray(messages),
    prefix,
  );
  return Object.entries(messages)
    .flatMap(([key, value]) => {
      const path = prefix + key;
      if (typeof value === "string") {
        assert.ok(value.trim(), `Empty message at ${path}`);
        return path;
      }
      const children = keys(value, path + ".");
      assert.ok(children.length, `Empty namespace at ${path}`);
      return children;
    })
    .sort();
}

async function read(locale) {
  return JSON.parse(
    await readFile(new URL(locale + ".json", directory), "utf8"),
  );
}

const reference = keys(await read(defaultLocale));
for (const locale of supportedLocales) {
  const messages = await read(locale);
  assert.deepEqual(
    keys(messages),
    reference,
    `Translation keys differ in ${locale}`,
  );
  const translate = createTranslator({
    locale,
    messages,
    onError(error) {
      throw error;
    },
  });
  const language = "BookNestLanguage";
  assert.ok(
    translate("LanguageSelector.changeLanguage", { language }).includes(
      language,
    ),
  );
  const token = "BookNestDestination";
  for (const [key, values] of [
    ["forDestination", { destination: token }],
    ["remove", { filter: token }],
    ["roomFilter", { name: token }],
    ["guestSummary", { adults: token, children: 1, rooms: 1 }],
  ])
    assert.ok(
      translate("SearchResults." + key, values).includes(token),
      locale,
    );
  for (const count of [0, 1, 2, 5, 21]) {
    assert.ok(
      translate("Search.results", { count }).includes(
        new Intl.NumberFormat(locale).format(count),
      ),
    );
  }
}
console.log(
  `${reference.length} message keys match across ${supportedLocales.length} locales.`,
);
