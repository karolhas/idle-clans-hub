import { openSync, readSync, closeSync, readdirSync } from "node:fs";
import { join } from "node:path";

const MAX_SIZE = 96;
const ICON_DIRS = ["gameimages", "pvmstats", "roles", "skills", "titles", "upgrades"];

/** Width and height are always at the same place in a PNG file. */
function getPngSize(file: string): [number, number] {
  const header = Buffer.alloc(24);
  const descriptor = openSync(file, "r");
  readSync(descriptor, header, 0, header.length, 0);
  closeSync(descriptor);
  return [header.readUInt32BE(16), header.readUInt32BE(20)];
}

describe("icons", () => {
  // Fix with: npm run shrink-icons
  it.each(ICON_DIRS)("are small enough in public/%s", (dir) => {
    const path = join(process.cwd(), "public", dir);
    const tooLarge = readdirSync(path)
      .filter((file) => file.endsWith(".png") && !file.startsWith("guild_house_"))
      .filter((file) => Math.max(...getPngSize(join(path, file))) > MAX_SIZE);
    expect(tooLarge).toEqual([]);
  });
});
