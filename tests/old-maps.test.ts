/*
 * (c) 2026: 975L <contact@975l.com>
 * (c) 2026: Laurent Marquet <laurent.marquet@laposte.net>
 *
 * This source file is subject to the MIT license that is bundled
 * with this source code in the file LICENSE.
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import { areCovered, isTooFar, type OldGround, oldMaps, withOldMap } from "../src/old-maps.ts";

const annecy = { latitude: 45.9, longitude: 6.12 };
const paris = { latitude: 48.85, longitude: 2.35 };
const madrid = { latitude: 40.4, longitude: -3.7 };

const style = {
  version: 8 as const,
  sources: { today: { type: "vector" as const } },
  layers: [{ id: "ground", type: "background" as const }],
};

// The sources an old map adds, by the bounds each is asked in
const boundsOf = (ground: OldGround) =>
  Object.entries(withOldMap(style, ground).sources)
    .filter(([id]) => id.startsWith("old-map"))
    .map(([, source]) => (source as { bounds: number[] }).bounds);

const holds = (bounds: number[][], { latitude, longitude }: typeof paris) =>
  bounds.some(([west, south, east, north]) => west <= longitude && longitude <= east && south <= latitude && latitude <= north);

// One place in France is enough for the choice to be offered
test("offers the old maps where one was drawn", () => {
  assert.equal(areCovered([madrid, paris]), true);
  assert.equal(areCovered([madrid]), false);
  assert.equal(areCovered([]), false);
});

// Today's map stays under the old one, asked in its rectangles only
test("lays an old map where it was drawn", () => {
  const laid = withOldMap(style, "etatmajor");
  assert.deepEqual(laid.sources.today, style.sources.today);
  assert.deepEqual(laid.layers[0], style.layers[0]);
  assert.equal(laid.layers.length, 1 + oldMaps.etatmajor.areas.length);
  assert.deepEqual(Object.keys(style.sources), ["today"]);

  for (const ground of ["etatmajor", "cassini"] as const) {
    assert.equal(holds(boundsOf(ground), paris), true);
    assert.equal(holds(boundsOf(ground), madrid), false);
  }
  // Savoy was not French yet when Cassini drew his map
  assert.equal(holds(boundsOf("etatmajor"), annecy), true);
  assert.equal(holds(boundsOf("cassini"), annecy), false);
});

// The hint goes away once the old map is wholly there
test("tells when an old map cannot be read yet", () => {
  assert.equal(isTooFar(6), true);
  assert.equal(isTooFar(9.5), false);
});
