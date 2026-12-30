/*
 * (c) 2026: 975L <contact@975l.com>
 * (c) 2026: Laurent Marquet <laurent.marquet@laposte.net>
 *
 * This source file is subject to the MIT license that is bundled
 * with this source code in the file LICENSE.
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactTestInstance } from "react-test-renderer";

import { type MapStyle, styleCredit, styleUrl } from "../src/map-style.ts";
import { oldMaps } from "../src/old-maps.ts";
import { createElement, during, render, texts } from "./render.ts";

const { PlacesMap } = await import("../src/places-map.tsx");

const style: MapStyle = { version: 8, sources: {}, layers: [{ id: "ground", type: "background" }] };
const settings = {
  bounds: [2, 45, 5, 48] as [number, number, number, number],
  label: "Places",
  mapStyle: async (): Promise<MapStyle> => style,
  look: { background: "white", color: "black", fontFamily: "A" },
};

const find = (root: ReactTestInstance, name: string) => root.findAll((node) => name === (node.type as unknown));

// The map, its frame, its markers and the credit in the look of the app
test("frames the places and credits the map", async () => {
  const { root } = await render(createElement(PlacesMap, { ...settings, room: 10, map: { touchPitch: false } }, createElement("Marker")));
  const [map] = find(root, "Map");
  assert.equal(map.props.mapStyle, style);
  assert.equal(map.props.accessibilityLabel, "Places");
  assert.equal(map.props.androidView, "surface");
  assert.equal(map.props.touchPitch, false);
  assert.equal(find(map, "Marker").length, 1);
  assert.deepEqual(find(map, "Camera")[0].props.initialViewState, {
    bounds: settings.bounds,
    padding: { top: 10, right: 10, bottom: 10, left: 10 },
  });

  assert.deepEqual(texts(root), [styleCredit]);
  assert.deepEqual(find(root, "Text")[0].props.style[1], { backgroundColor: "white", color: "black", fontFamily: "A" });
});

// A map scrolling with its page is a texture, or it would lag behind on Android
test("draws a still map as a texture", async () => {
  const { root } = await render(createElement(PlacesMap, { ...settings, still: true }));
  assert.equal(find(root, "Map")[0].props.androidView, "texture");
});

// The old map comes with the source its licence asks for, and the style stays the same object from one render to the next
test("lays an old map", async () => {
  const shown = await render(createElement(PlacesMap, { ...settings, ground: "cassini" }));
  const laid = find(shown.root, "Map")[0].props.mapStyle;
  assert.equal(laid.layers.length, 1 + oldMaps.cassini.areas.length);
  assert.deepEqual(texts(shown.root), [`${oldMaps.cassini.source}, ${styleCredit}`]);

  await during(() => shown.update(createElement(PlacesMap, { ...settings, ground: "cassini", label: "Other" })));
  assert.equal(find(shown.root, "Map")[0].props.mapStyle, laid);
});

// Without the network the map is a bare address: no old map can be laid on it, nor credited
test("credits only what it shows", async () => {
  const { root } = await render(createElement(PlacesMap, { ...settings, ground: "cassini", mapStyle: async () => styleUrl }));
  assert.equal(find(root, "Map")[0].props.mapStyle, styleUrl);
  assert.deepEqual(texts(root), [styleCredit]);
});

// A style the app fails to give still leaves a map
test("falls back on the bare address", async () => {
  const mapStyle = () => Promise.reject(new Error("storage damaged"));
  const { root } = await render(createElement(PlacesMap, { ...settings, mapStyle }));
  assert.equal(find(root, "Map")[0].props.mapStyle, styleUrl);
});

// A style coming once the screen is closed is left alone
test("waits for the style", async () => {
  let arrive: (style: MapStyle) => void = () => {};
  const mapStyle = () => new Promise<MapStyle>((resolve) => (arrive = resolve));
  const shown = await render(createElement(PlacesMap, { ...settings, mapStyle }));
  assert.equal(find(shown.root, "Map").length, 0);

  await during(() => shown.unmount());
  await during(() => arrive(style));
  assert.equal(shown.toJSON(), null);
});
