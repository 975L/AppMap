/*
 * (c) 2026: 975L <contact@975l.com>
 * (c) 2026: Laurent Marquet <laurent.marquet@laposte.net>
 *
 * This source file is subject to the MIT license that is bundled
 * with this source code in the file LICENSE.
 */

// The pictures of the map asked by the app, the path the next one comes as, and whether it never comes, as on Android without a network
export const pictures: { asked: Record<string, unknown>[]; path: string; stuck: boolean } = { asked: [], path: "", stuck: false };

// What the app's own stub of the files does with a picture written, given its uri; kept by resetPictures()
export const pictureFiles: { written: (uri: string) => void } = { written: () => {} };

let arrive = () => {};

// Brings the map back to its first state
export function resetPictures(): void {
  Object.assign(pictures, { asked: [], path: "file:///cache/map.png", stuck: false });
}

resetPictures();

// The stuck picture coming at last
export const comeAtLast = (): void => arrive();

// The map drawn out of the screen, the promise of a stuck one being settled by the test
export const StaticMapImageManager = {
  async createImage(options: Record<string, unknown>): Promise<string> {
    pictures.asked.push(options);
    if (pictures.stuck) {
      await new Promise<void>((resolve) => {
        arrive = resolve;
      });
    }
    pictureFiles.written(pictures.path.startsWith("/") ? `file://${pictures.path}` : pictures.path);

    return pictures.path;
  },
};

// The views, plain names a test renderer shows with their props
export const Camera = "Camera";
export const GeoJSONSource = "GeoJSONSource";
export const Layer = "Layer";
export const Map = "Map";
export const Marker = "Marker";
