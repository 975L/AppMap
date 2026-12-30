/*
 * (c) 2026: 975L <contact@975l.com>
 * (c) 2026: Laurent Marquet <laurent.marquet@laposte.net>
 *
 * This source file is subject to the MIT license that is bundled
 * with this source code in the file LICENSE.
 */

import type { StyleSpecification } from "@maplibre/maplibre-react-native";

import { type Bounds, fromWorld, type Place, toWorld } from "./mercator.ts";

// The maps places are shown on: today's, or an old one of France
export const grounds = ["now", "etatmajor", "cassini"] as const;
export type Ground = (typeof grounds)[number];
export type OldGround = Exclude<Ground, "now">;

// The left, top, right and bottom tiles of a rectangle, at the zoom the coverage is told at
type Area = [number, number, number, number];

type OldMap = { query: string; maxzoom: number; source: string; areas: Area[] };

// The IGN's open tiles, and the zooms between which they appear: further away they are a patchwork nobody can read
const tiles = "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&STYLE=normal";
const coverageZoom = 10;
const fade = { from: 8.5, to: 9.5 };

// The zoom at which one tile of 512 pixels, the size toWorld() counts with, is one unit wide
const unitZoom = -9;

// The old maps with the source their licence asks for and the rectangles of tiles they cover
export const oldMaps: Record<OldGround, OldMap> = {
  etatmajor: {
    query: "&LAYER=GEOGRAPHICALGRIDSYSTEMS.ETATMAJOR40&FORMAT=image/jpeg&TILEMATRIXSET=PM_6_15",
    maxzoom: 15,
    source: "Carte de l’état-major (1820-1866) © IGN",
    areas: [
      [516, 342, 519, 342],
      [516, 343, 520, 343],
      [516, 344, 522, 344],
      [516, 345, 524, 345],
      [515, 346, 525, 346],
      [513, 347, 525, 347],
      [506, 348, 508, 348],
      [512, 348, 527, 348],
      [506, 349, 530, 349],
      [506, 350, 531, 350],
      [502, 351, 502, 351],
      [506, 351, 535, 351],
      [500, 352, 535, 352],
      [498, 353, 534, 353],
      [497, 354, 534, 354],
      [498, 355, 534, 355],
      [499, 356, 534, 356],
      [500, 357, 534, 357],
      [502, 358, 533, 358],
      [505, 359, 531, 359],
      [504, 360, 531, 360],
      [504, 361, 530, 361],
      [507, 362, 531, 363],
      [507, 364, 532, 364],
      [508, 365, 532, 367],
      [508, 368, 531, 368],
      [508, 369, 532, 371],
      [508, 372, 534, 372],
      [507, 373, 533, 373],
      [507, 374, 532, 374],
      [507, 375, 522, 375],
      [527, 375, 531, 375],
      [538, 375, 538, 376],
      [508, 376, 520, 376],
      [528, 376, 530, 376],
      [511, 377, 521, 377],
      [537, 377, 539, 377],
      [516, 378, 521, 378],
      [536, 378, 539, 382],
    ],
  },
  cassini: {
    query: "&LAYER=BNF-IGNF_GEOGRAPHICALGRIDSYSTEMS.CASSINI&FORMAT=image/png&TILEMATRIXSET=PM_6_14",
    maxzoom: 14,
    source:
      "Carte de France de Cassini reconstituée en une version numérique de haute qualité, 2025 / Archives nationales et IGN – issue de la numérisation des planches originales: BIBLIOTHEQUE NATIONALE DE FRANCE (BNF), Bibliothèque, E/III/200",
    areas: [
      [516, 342, 519, 343],
      [516, 344, 522, 345],
      [515, 346, 527, 347],
      [505, 348, 508, 349],
      [512, 348, 531, 349],
      [505, 350, 536, 351],
      [502, 352, 534, 352],
      [497, 353, 534, 353],
      [498, 354, 534, 354],
      [498, 355, 538, 355],
      [499, 356, 539, 356],
      [500, 357, 538, 357],
      [502, 358, 538, 358],
      [505, 359, 538, 360],
      [506, 361, 538, 361],
      [507, 362, 538, 362],
      [507, 363, 529, 363],
      [532, 363, 538, 365],
      [508, 364, 528, 365],
      [508, 366, 538, 369],
      [508, 370, 531, 371],
      [508, 372, 532, 372],
      [507, 373, 532, 373],
      [506, 374, 532, 374],
      [507, 375, 521, 375],
      [527, 375, 530, 375],
      [507, 376, 520, 376],
      [528, 376, 530, 376],
      [512, 377, 520, 377],
      [516, 378, 520, 378],
    ],
  },
};

// The place a tile starts at, and the tile a place stands on, at the zoom of the coverage
const tileCorner = (x: number, y: number) => fromWorld({ x, y }, coverageZoom + unitZoom);
const tileOf = (place: Place) => toWorld(place, coverageZoom + unitZoom);

// Whether any old map was drawn where one of the places stands
export function areCovered(places: Place[]): boolean {
  return places
    .map(tileOf)
    .some(({ x, y }) =>
      Object.values(oldMaps).some(({ areas }) =>
        areas.some(([left, top, right, bottom]) => left <= x && x < right + 1 && top <= y && y < bottom + 1),
      ),
    );
}

// The style of today's map with an old one over it, asked only where it was drawn since its tiles hide the map elsewhere
export function withOldMap(style: StyleSpecification, ground: OldGround): StyleSpecification {
  const { query, maxzoom, areas } = oldMaps[ground];
  const layers = areas.map(([left, top, right, bottom], rank) => {
    const [west, north] = tileCorner(left, top);
    const [east, south] = tileCorner(right + 1, bottom + 1);
    const bounds: Bounds = [west, south, east, north];

    return {
      id: `old-map-${rank}`,
      source: {
        type: "raster" as const,
        tiles: [`${tiles}${query}&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}`],
        tileSize: 256,
        minzoom: coverageZoom,
        maxzoom,
        bounds,
      },
    };
  });

  return {
    ...style,
    sources: { ...style.sources, ...Object.fromEntries(layers.map(({ id, source }) => [id, source])) },
    layers: [
      ...style.layers,
      ...layers.map(({ id }): StyleSpecification["layers"][number] => ({
        id,
        type: "raster",
        source: id,
        minzoom: fade.from,
        paint: { "raster-opacity": ["interpolate", ["linear"], ["zoom"], fade.from, 0, fade.to, 1] },
      })),
    ],
  };
}

// Whether the map is too far away for an old one to be read on it
export function isTooFar(zoom: number): boolean {
  return fade.to > zoom;
}
