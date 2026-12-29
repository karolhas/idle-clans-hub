import Image from "next/image";
import { formatRole, formatTitle } from "@/utils/player/profileDetails";

// Titles that have a picture in public/titles
const TITLES_WITH_ICON = new Set([
  "apprentice",
  "honourable",
  "renowned",
  "exalted",
  "grandmaster",
]);

// Roles that have a picture in public/roles, with colors matching it
const ROLE_COLORS: Record<string, string> = {
  moderator: "bg-blue-500/10 border-blue-500/40 text-blue-200",
  contentcreator: "bg-fuchsia-500/10 border-fuchsia-500/40 text-fuchsia-200",
  wikicontributor: "bg-cyan-500/10 border-cyan-500/40 text-cyan-200",
  qa: "bg-orange-500/10 border-orange-500/40 text-orange-200",
};
const DEFAULT_ROLE_COLOR =
  "bg-emerald-500/10 border-emerald-500/40 text-emerald-200";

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
  const key = role.toLowerCase();
  const color = ROLE_COLORS[key];

  return (
    <span
      className={`inline-flex items-center gap-2 h-8 px-2.5 rounded-lg border text-sm font-semibold whitespace-nowrap ${
        color ?? DEFAULT_ROLE_COLOR
      }`}
    >
      {color && (
        <Image src={`/roles/${key}.png`} alt="" width={22} height={22} />
      )}
      {formatRole(role)}
    </span>
  );
}
