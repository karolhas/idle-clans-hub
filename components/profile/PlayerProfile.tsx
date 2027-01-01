"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import {
  TbBackpack,
  TbArrowBigUpLines,
  TbChartBar,
  TbDiamond,
  TbHistory,
  TbPlus,
  TbShirt,
  TbSwords,
} from "react-icons/tb";
import Skeleton from "@/components/ui/Skeleton";
import { LOADOUTS_TAB, useIsMyCharacter } from "@/hooks/useLoadoutsPath";
import { usePlayerProgress } from "@/hooks/usePlayerProgress";
import { saveCharacter, updateCharacterClan } from "@/lib/store/characters";
import type { Player } from "@/types/player.types";
import { getClanName } from "@/utils/player/profileDetails";
import BossesTab from "./BossesTab";
import EquipmentTab from "./EquipmentTab";
import LogsTab from "./LogsTab";
import ProfileHeader from "./ProfileHeader";
import ProfileTabs, { type ProfileTab } from "./ProfileTabs";
import SkillsTab from "./SkillsTab";
import UpgradesTab from "./UpgradesTab";
import XpGained from "./XpGained";

// Brings the gear and combat data, which other tabs don't need
const LoadoutsTab = dynamic(() => import("./LoadoutsTab"), {
  ssr: false,
  loading: () => <Skeleton height={600} />,
});

const DropsTab = dynamic(() => import("./DropsTab"), {
  ssr: false,
  loading: () => <Skeleton height={600} />,
});

const TABS = [
  { id: "skills", title: "Skills", icon: <TbChartBar size={18} /> },
  { id: "bosses", title: "Bosses", icon: <TbSwords size={18} /> },
  { id: "drops", title: "Drops", icon: <TbDiamond size={18} /> },
  { id: "equipment", title: "Equipment", icon: <TbShirt size={18} /> },
  { id: LOADOUTS_TAB, title: "Loadouts", icon: <TbBackpack size={18} /> },
  { id: "upgrades", title: "Upgrades", icon: <TbArrowBigUpLines size={18} /> },
  { id: "logs", title: "Logs", icon: <TbHistory size={18} /> },
] as const satisfies ProfileTab[];
/** Loadouts are kept in the browser, so other profiles have none. */
const PUBLIC_TABS = TABS.filter(({ id }) => id !== LOADOUTS_TAB);

export default function PlayerProfile({ player }: { player: Player }) {
  const { skills, bosses, rank } = usePlayerProgress(player);
  const isMine = useIsMyCharacter(player.username);

  return (
    <>
      <ProfileHeader
        player={player}
        skills={skills}
        bosses={bosses}
        rank={rank}
      />
      <ProfileTabs
        label="Player profile"
        tabs={isMine ? TABS : PUBLIC_TABS}
        action={<CharacterButton player={player} />}
      >
        {(tab) => (
          <>
            {tab === "skills" && (
              <>
                <XpGained player={player} />
                <SkillsTab skills={skills} />
              </>
            )}
            {tab === "bosses" && (
              <BossesTab
                bosses={bosses}
                towerFloor={player.pvmStats.ArcaneTowerHighestFloor}
              />
            )}
            {tab === "drops" && <DropsTab player={player} />}
            {tab === "equipment" && <EquipmentTab player={player} />}
            {tab === LOADOUTS_TAB && <LoadoutsTab player={player} />}
            {tab === "upgrades" && <UpgradesTab upgrades={player.upgrades} />}
            {tab === "logs" && <PlayerLogs player={player} />}
          </>
        )}
      </ProfileTabs>
    </>
  );
}

function PlayerLogs({ player }: { player: Player }) {
  const { username, userId, guildName } = player;
  return (
    <LogsTab
      mode="player"
      // Clan logs don't recognise names changed later
      name={guildName ? userId || username : undefined}
      note={
        guildName
          ? `What ${username} did in ${getClanName(player)}.`
          : `${username} is not in a clan, and the game keeps logs only for clans.`
      }
    />
  );
}

/** Adds the profile to the player's own characters. */
function CharacterButton({ player }: { player: Player }) {
  const { username } = player;
  const clan = getClanName(player);
  const isMine = useIsMyCharacter(username);

  useEffect(() => {
    updateCharacterClan(username, clan);
  }, [username, clan]);

  if (isMine) return null;
  return (
    <button
      type="button"
      onClick={() => saveCharacter({ name: username, clan })}
      className="ic-btn ic-btn-sm"
    >
      <TbPlus size={18} />
      Add to my characters
    </button>
  );
}
