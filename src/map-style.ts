/*
 * (c) 2026: 975L <contact@975l.com>
 * (c) 2026: Laurent Marquet <laurent.marquet@laposte.net>
 *
 * This source file is subject to the MIT license that is bundled
 * with this source code in the file LICENSE.
 */

import type { StyleSpecification } from "@maplibre/maplibre-react-native";

// The style the maps are drawn with, OpenFreeMap's, needing no key, and the credit its licence asks for
export const styleUrl = "https://tiles.openfreemap.org/styles/liberty";
export const styleCredit = "OpenFreeMap © OpenMapTiles, © OpenStreetMap contributors";

// How long the style is waited for, in milliseconds
const patience = 8000;

// What a map is given to be drawn: a style, or the address of one
export type MapStyle = StyleSpecification | string;

// Where the app keeps the last style read, one for each language
export type StyleCopy = {
  keep: (style: StyleSpecification, language: string) => void;
  read: (language: string) => Promise<unknown>;
};

type Settings = { language: () => string; copy?: StyleCopy };

// Whether what was read can be drawn
function isStyle(read: unknown): read is StyleSpecification {
  return "object" === typeof read && null !== read && "layers" in read && Array.isArray(read.layers) && "sources" in read;
}

// The style naming places in a language rather than in English, then by their own name in Latin letters, then as it is written there
function localize(style: StyleSpecification, language: string): StyleSpecification {
  const name = ["coalesce", ["get", `name:${language}`], ["get", "name:latin"], ["get", "name"]];

  return {
    ...style,
    layers: style.layers.map((layer) =>
      "symbol" === layer.type && JSON.stringify(layer.layout?.["text-field"] ?? null).includes("name_en")
        ? ({ ...layer, layout: { ...layer.layout, "text-field": name } } as typeof layer)
        : layer,
    ),
  };
}

// The style as the site of the maps gives it now
async function fetchStyle(): Promise<StyleSpecification> {
  const response = await fetch(styleUrl, { signal: AbortSignal.timeout(patience) });
  if (!response.ok) {
    throw new Error(`The map style answered ${response.status}`);
  }
  const read: unknown = await response.json();
  if (!isStyle(read)) {
    throw new Error("The map style cannot be read");
  }

  return read;
}

// The last copy the app kept, null when there is none or it cannot be drawn
async function lastCopy(copy: StyleCopy | undefined, language: string): Promise<StyleSpecification | null> {
  try {
    const kept = await copy?.read(language);

    return isStyle(kept) ? kept : null;
  } catch {
    return null;
  }
}

// Gives the app its "mapStyle", created once by its own module: the style in the language spoken, read once, else its last copy, else its bare address
export function createMapStyle({ language, copy }: Settings): () => Promise<MapStyle> {
  const known = new Map<string, StyleSpecification>();

  return async () => {
    const spoken = language();
    const read = known.get(spoken);
    if (undefined !== read) {
      return read;
    }

    try {
      const style = localize(await fetchStyle(), spoken);
      known.set(spoken, style);
      copy?.keep(style, spoken);

      return style;
    } catch {
      return known.get(spoken) ?? (await lastCopy(copy, spoken)) ?? styleUrl;
    }
  };
}
