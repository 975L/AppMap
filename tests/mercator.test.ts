/*
 * (c) 2026: 975L <contact@975l.com>
 * (c) 2026: Laurent Marquet <laurent.marquet@laposte.net>
 *
 * This source file is subject to the MIT license that is bundled
 * with this source code in the file LICENSE.
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import { fromWorld, placesBounds, toWorld } from "../src/mercator.ts";

const places = [
  { latitude: 48, longitude: 2 },
  { latitude: 45, longitude: 5 },
  { latitude: -33.5, longitude: -70.6 },
];

// A place is found back from its pixels, at any zoom
test("projects a place and finds it back", () => {
  assert.deepEqual(toWorld({ latitude: 0, longitude: 0 }, 0), { x: 256, y: 256 });
  for (const place of places) {
    const [longitude, latitude] = fromWorld(toWorld(place, 7.3), 7.3);
    assert.ok(1e-9 > Math.abs(longitude - place.longitude) && 1e-9 > Math.abs(latitude - place.latitude));
  }
});

// A lone place has bounds too, or the map would open on its doorstep
test("holds every place in the bounds", () => {
  assert.deepEqual(placesBounds(places.slice(0, 2)), [2, 45, 5, 48]);
  assert.deepEqual(placesBounds([{ latitude: 45, longitude: 5 }]), [4.8, 44.8, 5.2, 45.2]);
  assert.equal(placesBounds([]), null);
});
