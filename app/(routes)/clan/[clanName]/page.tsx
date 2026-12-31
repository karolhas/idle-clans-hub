"use client";

import { useParams } from "next/navigation";
import ClanProfile from "@/components/clan/ClanProfile";
import ProfilePage from "@/components/profile/ProfilePage";
import { useClanQuery } from "@/hooks/queries/useClanQuery";

export default function ClanPage() {
  const params = useParams<{ clanName: string }>();
  const searchedName = decodeURIComponent(params.clanName);
  const { data: clan, error } = useClanQuery(searchedName);
  const name = clan && (clan.clanName || clan.guildName || searchedName);

  return (
    <ProfilePage
      type="clan"
      searchedName={searchedName}
      loadedName={name}
      error={error}
    >
      {clan && name && <ClanProfile clan={clan} name={name} />}
    </ProfilePage>
  );
}
