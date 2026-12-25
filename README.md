# AppMap

[![GitHub](https://img.shields.io/github/license/975L/AppMap)](https://github.com/975L/AppMap/blob/main/LICENSE)
[![npm version](https://img.shields.io/npm/v/@c975l/app-map)](https://www.npmjs.com/package/@c975l/app-map)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/975L/AppMap/badge)](https://scorecard.dev/viewer/?uri=github.com/975L/AppMap)
[![Codacy Grade](https://app.codacy.com/project/badge/Grade/9495d62d8ced42a58269055527bd0608)](https://app.codacy.com/gh/975L/AppMap/dashboard)
[![Codacy Coverage](https://app.codacy.com/project/badge/Coverage/9495d62d8ced42a58269055527bd0608)](https://app.codacy.com/gh/975L/AppMap/dashboard)

<p align="center"><img src="https://raw.githubusercontent.com/975L/AppMap/main/.github/images/AppMap.png" alt="AppMap" width="640"></p>

**The maps of the c975L mobile apps, built with Expo and React Native.**

> **TL;DR** — AppMap shows places on a MapLibre map that needs no key, names them in the language of the app, keeps their style for when the network is out of reach, and can lay the old maps of France over today's. The app keeps its markers, its words, its colours and its storage.

## What you get

- A map of places framed on their bounds, whose markers are yours
- Countries and towns named in the language of the app, not in English
- The last style read kept for when the network is out of reach
- The credit the licences ask for, written on the map
- The état-major (1820-1866) and Cassini (18th century) maps of the IGN, laid only where they were drawn
- A place turned into pixels and back, for what you draw over a map
- MapLibre played by your tests, without a phone

## Quick start

```bash
npx expo install @maplibre/maplibre-react-native
npm install @c975l/app-map
```

Then follow the full [installation](#installation) section below.

## For AI agents

- **Skills**, read straight from `node_modules/@c975l/app-map/skills/` by a coding agent (see [AI agent skills](#ai-agent-skills)):
  - [c975l-app-map](skills/c975l-app-map/SKILL.md) — a map from its style to its credit, the old maps, and the mistakes an agent makes about the bounds, the copies and the still maps

## Reference

> **For developers** — `createMapStyle()` gives the app its style, `PlacesMap` shows it, `withOldMap()` lays an old map over any style, and `toWorld()` tells where a place stands in pixels.

### Contents

- **Setup** — [modules](#modules) · [installation](#installation)
- **Using it** — [the style](#the-style) · [a map of places](#a-map-of-places) · [old maps](#old-maps) · [the projection](#the-projection)
- **Quality** — [tests](#tests) · [AI agent skills](#ai-agent-skills) · [development](#development) · [license](#license)

> [!TIP]
> If this package **helps you save development time**:
>
> - [**star** it on GitHub](https://github.com/975L/AppMap) — helps others find it
> - [**open an issue**](https://github.com/975L/AppMap/issues/new) to share how you use it — genuinely useful feedback
>
> And if you'd like to support the work directly, the **Sponsor** button at the top of the GitHub page is there for that. Thank you!

---

## Modules

| Module | Role | Native module to install |
| --- | --- | --- |
| `@c975l/app-map/places-map` | The map of places, with its credit | `@maplibre/maplibre-react-native` |
| `@c975l/app-map/map-style` | OpenFreeMap's style in the language of the app, with its copy | none |
| `@c975l/app-map/old-maps` | The old maps of France over a style | none |
| `@c975l/app-map/mercator` | Places to pixels and back, bounds of places | none |
| `@c975l/app-map/testing` | Stub of MapLibre, for `node --test` | none |

## Installation

```bash
npx expo install @maplibre/maplibre-react-native
npm install @c975l/app-map
```

MapLibre holds native code: add `@maplibre/maplibre-react-native` to the `plugins` of `app.json`, then build the app again.

## The style

Created once, in a module of the app:

```ts
import { createMapStyle } from "@c975l/app-map/map-style";

export const mapStyle = createMapStyle({
  language: () => "fr",
  copy: {
    keep: (style, language) => save(`style-${language}`, style),
    read: (language) => load(`style-${language}`),
  },
});
```

`mapStyle()` reads OpenFreeMap's style once for each language. Out of reach of the network, it answers the last copy kept by the app, then the bare address of the style, which MapLibre may still have. `copy` is optional, and a storage that fails costs nothing.

## A map of places

```tsx
import { placesBounds } from "@c975l/app-map/mercator";
import { PlacesMap } from "@c975l/app-map/places-map";

const bounds = placesBounds(places);

{null !== bounds ? (
  <PlacesMap bounds={bounds} label="Places" mapStyle={mapStyle} look={{ background: "#FFFFFF", color: "#222222" }}>
    {markers}
  </PlacesMap>
) : null}
```

| Prop | Value |
| --- | --- |
| `bounds` | West, south, east and north, from `placesBounds()` |
| `label` | What a screen reader says of the map |
| `mapStyle` | What `createMapStyle()` gave the app |
| `look` | `background`, `color` and `fontFamily` of the credit |
| `room` | Pixels left around the places, 40 by default |
| `ground` | `now` by default, or an old map |
| `still` | For a map scrolling with its page, drawn as a texture on Android |
| `map` | Any prop of MapLibre's own `Map`, its `ref` included |

## Old maps

```ts
import { areCovered, grounds, isTooFar } from "@c975l/app-map/old-maps";
```

- `grounds` lists the choices: `now`, `etatmajor` and `cassini`. Their names are words of the app
- `areCovered(places)` tells whether an old map was drawn where one of the places stands
- `isTooFar(zoom)` tells whether the map is too far away for an old one to be read: they appear from zoom 8.5 to 9.5
- `withOldMap(style, ground)` lays one over a style, for a picture or a film of the map. Write the `source` of `oldMaps` with it: the licence asks for it

The tiles are the open ones of the IGN, asked only where a map was drawn: elsewhere they are white and would hide today's.

## The projection

```ts
import { fromWorld, toWorld } from "@c975l/app-map/mercator";

const { x, y } = toWorld({ latitude: 48.85, longitude: 2.35 }, 6);
const [longitude, latitude] = fromWorld({ x, y }, 6);
```

Both count in pixels of the whole world drawn at a zoom, 512 wide at zoom 0, as MapLibre does.

## Tests

Spread `stubs` in the `installStubs()` of [AppCore](https://github.com/975L/AppCore), in the file given to `--import`:

```ts
import { installStubs } from "@c975l/app-core/testing";
import { stubs } from "@c975l/app-map/testing";

installStubs({ ...stubs });
```

A test then plays the pictures MapLibre draws out of the screen:

```ts
import { comeAtLast, pictureFiles, pictures, resetPictures } from "@c975l/app-map/testing/stubs/maplibre-react-native";

pictureFiles.written = (uri) => cached.set(uri, new Uint8Array());
pictures.stuck = true;
// … then pictures.asked holds what the app asked, and comeAtLast() lets the picture come
```

## AI agent skills

The package ships a skill of its own, `skills/c975l-app-map/SKILL.md`, written for the coding agent of the app installing this package rather than for someone modifying it. Point your agent at it:

```text
node_modules/@c975l/app-map/skills/
```

Nothing is copied into your project: the file follows the package at each `npm update`. A user of Claude Code wanting it to load by itself symlinks it into their own skills directory:

```bash
ln -s ../../node_modules/@c975l/app-map/skills/c975l-app-map .claude/skills/c975l-app-map
```

`tests/skills.test.ts` keeps the file and this README honest: every module, export, function and path they quote is checked against the sources.

## Development

```bash
npm install
npm run qa
```

`qa` runs, in order, as GitHub does on each push:

| Script | Checks |
| --- | --- |
| `audit-deps` | Known vulnerabilities of the dependencies |
| `format` | Prettier; `format-fix` rewrites the files |
| `lint` | ESLint: Yoda conditions, complexity, length of the functions |
| `lint-types` | ESLint with the types: unsafe values, forgotten promises, conditions that never change |
| `types` | TypeScript, in strict mode |
| `coverage` | The tests, with their coverage thresholds |
| `build` | The compiled package, in `dist/` |
| `pack-check` | publint: the published archive and its exports |

The package ships compiled JavaScript with its types, as Node does not run TypeScript from `node_modules`. To try a version in an app before it is published, run `npm pack`, then `npm install --no-save` with the archive in the app.

## License

[MIT](LICENSE)
