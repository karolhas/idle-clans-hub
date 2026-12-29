import Image from "next/image";
import type { IconType } from "react-icons";
import { FaBook, FaBug, FaShieldAlt, FaVideo } from "react-icons/fa";
import { formatRole, formatTitle } from "@/utils/player/profileDetails";

// Titles that have a picture in public/titles
const TITLES_WITH_ICON = new Set([
  "apprentice",
  "honourable",
  "renowned",
  "exalted",
  "grandmaster",
]);

// The game has no pictures for roles
const ROLE_ICONS: Record<string, IconType> = {
  wikicontributor: FaBook,
  contentcreator: FaVideo,
  moderator: FaShieldAlt,
  qa: FaBug,
};

export function TitleBadge({ title }: { title: string }) {
  const key = title.toLowerCase();

  return (
    <span className="text-white ml-2 font-semibold tracking-wide inline-flex items-center gap-1.5">
      {TITLES_WITH_ICON.has(key) && (
        <Image src={`/titles/${key}.png`} alt="" width={20} height={20} />
      )}
      {formatTitle(title)}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const Icon = ROLE_ICONS[role.toLowerCase()];

  return (
    <span className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-md bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 font-semibold">
      {Icon && <Icon aria-hidden />}
      {formatRole(role)}
    </span>
  );
}
