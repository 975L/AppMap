/*
 * (c) 2026: 975L <contact@975l.com>
 * (c) 2026: Laurent Marquet <laurent.marquet@laposte.net>
 *
 * This source file is subject to the MIT license that is bundled
 * with this source code in the file LICENSE.
 */

import { Camera, Map } from "@maplibre/maplibre-react-native";
import { type ComponentProps, type ReactNode, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { type MapStyle, styleCredit, styleUrl } from "./map-style.ts";
import type { Bounds } from "./mercator.ts";
import { type Ground, oldMaps, withOldMap } from "./old-maps.ts";

// The colours and the font of the credit, those of the app
export type CreditLook = { background: string; color: string; fontFamily?: string };

// "map" is handed to MapLibre as it is, "mapStyle" comes from createMapStyle(), "still" is for a map scrolling with its page
export type PlacesMapProps = {
  bounds: Bounds;
  label: string;
  mapStyle: () => Promise<MapStyle>;
  look: CreditLook;
  still?: boolean;
  map?: Partial<ComponentProps<typeof Map>>;
  room?: number;
  ground?: Ground;
  children?: ReactNode;
};

// The old map laid over the style, with the credits of both; a bare address takes none
function lay(style: MapStyle, ground: Ground): { style: MapStyle; credit: string } {
  if ("now" === ground || "string" === typeof style) {
    return { style, credit: styleCredit };
  }

  return { style: withOldMap(style, ground), credit: `${oldMaps[ground].source}, ${styleCredit}` };
}

// A map of places framed on their bounds, its markers given by the screen, with the credit its licence asks; a still one is drawn as a texture, to scroll with its page
export function PlacesMap({ bounds, label, mapStyle, look, still = false, map, room = 40, ground = "now", children }: PlacesMapProps) {
  const [style, setStyle] = useState<MapStyle | null>(null);

  useEffect(() => {
    let current = true;

    // A style the app fails to give leaves the bare address, never an empty screen
    void mapStyle()
      .catch(() => styleUrl)
      .then((read) => {
        if (current) {
          setStyle(read);
        }
      });

    return () => {
      current = false;
    };
  }, [mapStyle]);

  // Kept from one render to the next, the map loading its style again when it changes
  const laid = useMemo(() => (null === style ? null : lay(style, ground)), [style, ground]);

  if (null === laid) {
    return <View style={styles.fill} />;
  }

  return (
    <>
      <Map
        style={styles.fill}
        mapStyle={laid.style}
        logo={false}
        attribution={false}
        compass={false}
        androidView={still ? "texture" : "surface"}
        accessibilityLabel={label}
        {...map}
      >
        <Camera initialViewState={{ bounds, padding: { top: room, right: room, bottom: room, left: room } }} maxZoom={16} />
        {children}
      </Map>
      <Text style={[styles.credit, { backgroundColor: look.background, color: look.color, fontFamily: look.fontFamily }]}>
        {laid.credit}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  credit: { position: "absolute", right: 0, bottom: 0, paddingHorizontal: 6, paddingVertical: 2, fontSize: 11 },
});
