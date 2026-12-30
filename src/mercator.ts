/*
 * (c) 2026: 975L <contact@975l.com>
 * (c) 2026: Laurent Marquet <laurent.marquet@laposte.net>
 *
 * This source file is subject to the MIT license that is bundled
 * with this source code in the file LICENSE.
 */

// A place on Earth, in degrees
export type Place = { latitude: number; longitude: number };

// A point, in pixels of the whole world drawn at a zoom
export type Point = { x: number; y: number };

// The west, south, east and north of a region, as MapLibre takes them
export type Bounds = [number, number, number, number];

// The width of the world at zoom 0, the one MapLibre reckons with
const worldWidth = 512;

// How far the bounds of a lone place reach around it, in degrees
const loneRoom = 0.2;

// Where a place stands in the whole world drawn at a zoom
export function toWorld({ latitude, longitude }: Place, zoom: number): Point {
  const size = worldWidth * 2 ** zoom;
  const sine = Math.sin((latitude * Math.PI) / 180);

  return { x: ((longitude + 180) / 360) * size, y: (0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI)) * size };
}

// The longitude and latitude of a point of the whole world drawn at a zoom
export function fromWorld({ x, y }: Point, zoom: number): [number, number] {
  const size = worldWidth * 2 ** zoom;

  return [(x / size) * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / size))) * 180) / Math.PI];
}

// The bounds holding every place, some room being left around a lone one, null without any
export function placesBounds(places: Place[]): Bounds | null {
  if (0 === places.length) {
    return null;
  }
  const longitudes = places.map((place) => place.longitude);
  const latitudes = places.map((place) => place.latitude);
  const room = 1 === places.length ? loneRoom : 0;

  return [Math.min(...longitudes) - room, Math.min(...latitudes) - room, Math.max(...longitudes) + room, Math.max(...latitudes) + room];
}
