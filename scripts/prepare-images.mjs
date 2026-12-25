// Local, one-off image preparation. Never runs in the browser or during the build.
//   npm run images
// 1. Downloads every car photo listed in src/data/fleet.json to its `image` path, then writes
//    <name>-960.webp and <name>-480.webp next to it. The site only loads the WebP files.
// 2. Converts the two studio stills to WebP at 1920 and 960 px.
// 3. Cuts the favicon out of the blue swoosh of the logo.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const fleet = JSON.parse(await readFile(path.join(root, "src/data/fleet.json"), "utf8"));

async function downloadCar(car) {
  const response = await fetch(car.imageSource);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const source = Buffer.from(await response.arrayBuffer());
  // sharp throws when the body is not a real image (an HTML error page, for example).
  const meta = await sharp(source).metadata();
  if (!meta.width || meta.width < 200) throw new Error(`unexpected size ${meta.width}px`);

  const target = path.join(publicDir, car.image);
  // The original photo is reversed when `mirrorImage` is set.
  const original = car.mirrorImage ? await sharp(source).flop().toBuffer() : source;
  await writeFile(target, original);
  await Promise.all(
    [960, 480].map((width) =>
      sharp(original)
        .flatten({ background: "#fff" })
        .resize({ width })
        .webp({ quality: 82 })
        .toFile(target.replace(/\.\w+$/, `-${width}.webp`)),
    ),
  );
  return `${meta.format} ${meta.width}x${meta.height}`;
}

async function cars() {
  await mkdir(path.join(publicDir, "fleet"), { recursive: true });
  const queue = [...fleet];
  const failures = [];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let car = queue.shift(); car; car = queue.shift()) {
        try {
          console.log("ok  ", car.slug, await downloadCar(car));
        } catch (error) {
          failures.push(car.slug);
          console.error("FAIL", car.slug, error.message);
        }
      }
    }),
  );
  if (failures.length) throw new Error(`${failures.length} photo(s) failed: ${failures}`);
}

async function stills() {
  await mkdir(path.join(publicDir, "studio"), { recursive: true });
  await Promise.all(
    ["range-rover", "clio"].flatMap((name) =>
      [960, 1920].map((width) =>
        sharp(path.join(root, `assets-src/${name}-start.png`))
          .resize({ width })
          .webp({ quality: 82 })
          .toFile(path.join(publicDir, `studio/${name}-${width}.webp`)),
      ),
    ),
  );
}

async function favicon() {
  const logo = path.join(publicDir, "brand/lamyacars-logo-white.webp");
  const { data, info } = await sharp(logo)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  // Keep only the blue pixels of the upper swoosh.
  const box = { left: info.width, top: info.height, right: 0, bottom: 0 };
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 4;
      const blue = y < info.height * 0.4 && data[i + 2] - data[i] > 60 && data[i + 3] > 40;
      if (!blue) {
        data[i + 3] = 0;
        continue;
      }
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
  }
  const swoosh = await sharp(data, { raw: info })
    .extract({
      left: box.left,
      top: box.top,
      width: box.right - box.left + 1,
      height: box.bottom - box.top + 1,
    })
    .png()
    .toBuffer();
  const icon = async (size) =>
    sharp({ create: { width: size, height: size, channels: 4, background: "#0A0C0E" } })
      .composite([
        {
          input: await sharp(swoosh)
            .resize({ width: Math.round(size * 0.86) })
            .toBuffer(),
        },
      ])
      .png()
      .toBuffer();
  await writeFile(path.join(publicDir, "apple-touch-icon.png"), await icon(180));
  // An .ico file is a 22-byte header followed by a PNG.
  const png = await icon(48);
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(48, 6);
  header.writeUInt8(48, 7);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18);
  await writeFile(path.join(publicDir, "favicon.ico"), Buffer.concat([header, png]));
}

await Promise.all([cars(), stills(), favicon()]);
