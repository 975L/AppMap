/*
 * (c) 2026: 975L <contact@975l.com>
 * (c) 2026: Laurent Marquet <laurent.marquet@laposte.net>
 *
 * This source file is subject to the MIT license that is bundled
 * with this source code in the file LICENSE.
 */

import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { createMapStyle, type StyleCopy, styleUrl } from "../src/map-style.ts";

const named = (language: string) => ["coalesce", ["get", `name:${language}`], ["get", "name:latin"], ["get", "name"]];
const place = (name: unknown) => ({ id: "place", type: "symbol", layout: { "text-size": 12, "text-field": name } });
const others = [
  { id: "ground", type: "background" },
  { id: "road", type: "symbol", layout: { "text-field": ["to-string", ["get", "ref"]] } },
  { id: "icon", type: "symbol" },
];
const styleOf = (name: unknown) => ({ version: 8, sources: {}, layers: [...others, place(name)] });
const upstream = styleOf(["coalesce", ["get", "name_en"], ["get", "name"]]);

// The site of the maps played by a test, counting what it is asked
let asked = 0;
function answer(respond: () => Response): void {
  globalThis.fetch = async () => {
    asked += 1;

    return respond();
  };
}

// The storage of the app, one copy for each language
function storage(): StyleCopy & { copies: Map<string, unknown> } {
  const copies = new Map<string, unknown>();

  return { copies, keep: (style, language) => void copies.set(language, style), read: async (language) => copies.get(language) };
}

const offline = () => {
  throw new TypeError("Network request failed");
};

beforeEach(() => {
  asked = 0;
  answer(() => Response.json(upstream));
});

// Only the names of places are rewritten, and the style of a language is read once
test("names places in the language of the app", async () => {
  let language = "fr";
  const mapStyle = createMapStyle({ language: () => language });

  assert.deepEqual(await mapStyle(), styleOf(named("fr")));
  await mapStyle();
  assert.equal(asked, 1);

  language = "es";
  assert.deepEqual(await mapStyle(), styleOf(named("es")));
  assert.equal(asked, 2);
});

// Out of reach, the map is drawn from the last copy in that language, and from the bare address when there is none
test("falls back on the last copy, then on the address", async () => {
  const copy = storage();
  await createMapStyle({ language: () => "fr", copy })();

  answer(offline);
  assert.deepEqual(await createMapStyle({ language: () => "fr", copy })(), styleOf(named("fr")));
  assert.equal(await createMapStyle({ language: () => "es", copy })(), styleUrl);
  assert.equal(await createMapStyle({ language: () => "fr" })(), styleUrl);
});

// A failure is not remembered: the network may be back for the next map
test("asks again after a failure", async () => {
  const mapStyle = createMapStyle({ language: () => "fr" });
  for (const respond of [
    () => new Response(null, { status: 503 }),
    () => new Response("<html>"),
    () => Response.json({ error: "busy" }),
    () => Response.json(null),
  ]) {
    answer(respond);
    assert.equal(await mapStyle(), styleUrl);
  }

  answer(() => Response.json(upstream));
  assert.deepEqual(await mapStyle(), styleOf(named("fr")));
});

// A storage full, broken or damaged never costs the map
test("does without the storage of the app", async () => {
  const full: StyleCopy = { keep: offline, read: async () => offline() };
  assert.deepEqual(await createMapStyle({ language: () => "fr", copy: full })(), styleOf(named("fr")));

  answer(offline);
  assert.equal(await createMapStyle({ language: () => "fr", copy: full })(), styleUrl);
  assert.equal(await createMapStyle({ language: () => "fr", copy: { ...full, read: async () => ({ damaged: true }) } })(), styleUrl);
});
