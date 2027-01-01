import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import ShareCard, {
  DISPLAY_FONT,
  TEXT_FONT,
  type Pictures,
} from "@/components/cards/ShareCard";
import { THEMES, type ThemeId } from "@/utils/preferences/themes";
import { getPicturePaths, type CardContent } from "@/utils/share/cardContent";
import { CARD_HEIGHT, CARD_WIDTH } from "@/utils/share/shareLinks";
import { getThemeColors } from "./themeColors";

const PUBLIC_DIR = join(process.cwd(), "public");
const FONTS_DIR = join(process.cwd(), "lib/cards/fonts");

const loadFonts = async () => {
  const [text, bold, display] = await Promise.all([
    readFile(join(FONTS_DIR, "ZalandoSans-SemiBold.ttf")),
    readFile(join(FONTS_DIR, "ZalandoSans-ExtraBold.ttf")),
    readFile(join(FONTS_DIR, "ZalandoSansExpanded-ExtraBold.ttf")),
  ]);
  return [
    { name: TEXT_FONT, data: text, weight: 600 as const },
    { name: TEXT_FONT, data: bold, weight: 800 as const },
    { name: DISPLAY_FONT, data: display, weight: 800 as const },
  ];
};

let fonts: ReturnType<typeof loadFonts> | undefined;

/** Undefined when there is no such picture: the game gets new items first. */
const loadPicture = async (path: string): Promise<string | undefined> => {
  try {
    const file = await readFile(join(PUBLIC_DIR, path));
    return `data:image/png;base64,${file.toString("base64")}`;
  } catch {
    return undefined;
  }
};

const loadPictures = async (paths: string[]): Promise<Pictures> =>
  Object.fromEntries(
    await Promise.all(
      paths.map(async (path) => [path, await loadPicture(path)] as const)
    )
  );

export async function renderCard(
  content: CardContent,
  theme: ThemeId,
  headers: Record<string, string>
): Promise<ImageResponse> {
  const { image } = THEMES.find(({ id }) => id === theme)!;
  fonts ??= loadFonts();
  const [loadedFonts, colors, pictures, gem] = await Promise.all([
    fonts,
    getThemeColors(theme),
    loadPictures(getPicturePaths(content)),
    loadPicture(`/gameimages/${image}.png`),
  ]);
  return new ImageResponse(
    (
      <ShareCard
        content={content}
        colors={colors}
        pictures={pictures}
        gem={gem}
      />
    ),
    { width: CARD_WIDTH, height: CARD_HEIGHT, fonts: loadedFonts, headers }
  );
}
