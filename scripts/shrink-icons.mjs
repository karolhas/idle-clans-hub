// Shrinks icons to the size the site shows them in, because they are sent to the
// browser as they are. Run after adding icons by hand: npm run shrink-icons
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

// Most icons are shown at up to 48 px, so this is sharp on phones too
const ICON_SIZE = 96;
// The game's icons have few colours, so this looks the same and is much smaller
const PNG_OPTIONS = { palette: true, quality: 80, effort: 10 };
const PUBLIC_DIR = new URL("../public/", import.meta.url);
const ICON_DIRS = ["gameimages", "pvmstats", "roles", "skills", "titles", "upgrades"];
/** Shown as a large picture, not as an icon. */
const LARGE_PICTURE = /^guild_house_/;

/** Returns the same bytes when the icon is already small enough. */
export const shrinkIcon = async (icon) => {
  const { width, height } = await sharp(icon).metadata();
  if (Math.max(width, height) <= ICON_SIZE) return icon;
  return sharp(icon)
    .resize(ICON_SIZE, ICON_SIZE, { fit: "inside" })
    .png(PNG_OPTIONS)
    .toBuffer();
};

const shrinkAll = async () => {
  for (const dir of ICON_DIRS) {
    const dirUrl = new URL(`${dir}/`, PUBLIC_DIR);
    const files = readdirSync(dirUrl).filter(
      (file) => file.endsWith(".png") && !LARGE_PICTURE.test(file),
    );
    let shrunk = 0;
    for (const file of files) {
      const fileUrl = new URL(file, dirUrl);
      const icon = readFileSync(fileUrl);
      const smallIcon = await shrinkIcon(icon);
      if (smallIcon === icon) continue;
      writeFileSync(fileUrl, smallIcon);
      shrunk += 1;
    }
    console.log(`${dir}: ${shrunk} of ${files.length} icons shrunk`);
  }
};

const isRunDirectly = import.meta.url === pathToFileURL(process.argv[1]).href;
if (isRunDirectly) await shrinkAll();
