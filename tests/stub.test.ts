/*
 * (c) 2026: 975L <contact@975l.com>
 * (c) 2026: Laurent Marquet <laurent.marquet@laposte.net>
 *
 * This source file is subject to the MIT license that is bundled
 * with this source code in the file LICENSE.
 */

import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { comeAtLast, pictureFiles, pictures, resetPictures, StaticMapImageManager } from "../testing/stubs/maplibre-react-native.ts";

beforeEach(resetPictures);

// The app's own stub of the files is told of each picture, by a uri even when the phone gives a bare path
test("hands a picture to the files of the app", async () => {
  const written: string[] = [];
  pictureFiles.written = (uri) => written.push(uri);
  assert.equal(await StaticMapImageManager.createImage({ zoom: 5 }), "file:///cache/map.png");
  pictures.path = "/cache/other.png";
  await StaticMapImageManager.createImage({ zoom: 6 });

  assert.deepEqual(written, ["file:///cache/map.png", "file:///cache/other.png"]);
  assert.deepEqual(pictures.asked, [{ zoom: 5 }, { zoom: 6 }]);
});

test("keeps a stuck picture until the test lets it come", async () => {
  pictures.stuck = true;
  let come = false;
  const picture = StaticMapImageManager.createImage({}).then(() => (come = true));
  await Promise.resolve();
  assert.equal(come, false);

  comeAtLast();
  await picture;
  assert.equal(come, true);
});
