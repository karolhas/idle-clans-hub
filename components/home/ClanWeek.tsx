"use client";

import Panel from "@/components/ui/Panel";
import Skeleton from "@/components/ui/Skeleton";
import { useClanActivityQuery } from "@/hooks/queries/useClanActivityQuery";
import { useClanQuery } from "@/hooks/queries/useClanQuery";
import { getMemberActivity } from "@/utils/clan/clanActivity";
import { formatNumber } from "@/utils/format";
import { PICTURES } from "@/utils/pictures";
import { getSearchPath } from "@/utils/search/searchPath";
import PanelLink from "./PanelLink";

const WEEK = 168;
const TOP_MEMBERS = 3;

interface ClanWeekProps {
  clanName: string;
  title: string;
  /** Name of the player in the member list. */
  memberName: string;
}

/** Who gained the most XP for the clan, and where the player is. */
export default function ClanWeek({
  clanName,
  title,
  memberName,
}: ClanWeekProps) {
  const { data: clan } = useClanQuery(clanName);
  const { data: experience, isPending, error } = useClanActivityQuery(
    clanName,
    WEEK
  );
  const activity = getMemberActivity(clan?.memberlist ?? [], experience);
  const ownPlace = activity.findIndex(
    (member) => member.memberName === memberName
  );
  const shown = activity
    .map((member, index) => ({ ...member, place: index + 1 }))
    .filter((_, index) => index < TOP_MEMBERS || index === ownPlace);

  return (
    <Panel
      title={`${title} this week`}
      picture={PICTURES.clan}
      action={
        <PanelLink href={getSearchPath("clan", clanName)}>Clan page</PanelLink>
      }
    >
      {isPending && <Skeleton label="Loading the clan" height={200} />}
      {error && <p className="ic-loss">{error.message}</p>}
      {!isPending && !error && (
        <ol>
          {shown.map(({ memberName: id, displayName, place, xp }) => (
            <li
              key={id}
              className={`ic-line ic-num ${id === memberName ? "ic-mine" : ""}`}
            >
              <span className="w-6">{place}</span>
              <span className="ic-strong min-w-0 break-words">{displayName}</span>
              <span className="ml-auto whitespace-nowrap">
                {formatNumber(xp)} XP
              </span>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
