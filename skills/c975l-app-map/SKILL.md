---
name: c975l-app-map
description: "Use this skill when showing a map in an Expo / React Native app that installs @c975l/app-map. Covers the map of places and its credit, the style in the language of the app and its copy without a network, the old maps of France, the projection of a place to pixels, and the stub of MapLibre for the tests. Trigger on any import of @c975l/app-map, or before writing a MapLibre style, an attribution or a Mercator projection."
---

# c975L AppMap

> Maps on MapLibre, needing no key. The app keeps its markers, its words, its colours and its storage.

**Package:** `@c975l/app-map`

**Key source paths** (relative to the root of the repository; the package ships them compiled, in `dist/`, with their types):
`src/places-map.tsx`, `src/map-style.ts`, `src/old-maps.ts`, `src/mercator.ts`, `testing/index.ts`, `testing/stubs/maplibre-react-native.ts`

**Related documentation:** this package's `README.md` is the reference, with the props of the map.

**Related skills:** `c975l-app-core` in `@c975l/app-core`, for the test tools.

## Rules an agent must keep

- Call `createMapStyle()` once, in a module of the app, never in a component: the style is read once for each language, and a new function at each render would load the map again.
- Give it a `copy`, or the map has no names in the language of the app without a network. Keep one copy for each language.
- Keep the credit: the licences of OpenStreetMap, OpenMapTiles and the IGN ask for it. `PlacesMap` writes it by itself; a picture or a film of the map writes `styleCredit`, with the `source` of the old map.
- Give `PlacesMap` bounds from `placesBounds()`, and show no map when they are `null`.
- Set `still` on a map inside a scrolling page, and take the touches away from it with `pointerEvents="none"` on its parent.
- Offer an old map only when `areCovered()` says one was drawn there, and tell the user to zoom in while `isTooFar()`.
- Write the names of the old maps in the words of the app: the package gives their keys, `grounds`, and the source, which is not translated.
- Put the same places in a list too: a map alone cannot be read by a screen reader.
- A longitude comes first in `fromWorld()` and in the bounds, as MapLibre takes them; `toWorld()` takes names.

## Tests

- Spread `stubs` in the `installStubs()` of `@c975l/app-core/testing`, and bring the pictures back with `resetPictures()` before each test:

```ts
import { pictures, resetPictures } from "@c975l/app-map/testing/stubs/maplibre-react-native";
```

- The stub draws nothing: look at the map on a real Android phone and on an iPhone, with and without a network.

## Never do

- Edit `node_modules/@c975l/app-map/`: correct the package, publish it, then update the app.
- Name in the app's `package.json` a version npm does not serve yet.
- Download the tiles of a whole region for later: the package keeps the style, not the tiles, and their servers may forbid it.
