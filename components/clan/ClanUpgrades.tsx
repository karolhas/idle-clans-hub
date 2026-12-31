import Bar from "@/components/ui/Bar";
import Pic from "@/components/ui/Pic";
import type { ClanData } from "@/types/clan.types";
import { getClanUpgrades } from "@/utils/clan/clanUpgrades";
import { getUpgradeTier } from "@/utils/player/prestige";

export default function ClanUpgrades({ clan }: { clan: ClanData }) {
  const upgrades = getClanUpgrades(
    clan.serializedUpgrades,
    clan.repeatableUpgradeCounts
  );
  const ownedCount = upgrades.filter(({ tier }) => tier > 0).length;

  const getStatus = (tier: number, maxTier?: number) => {
    if (tier === 0) return "Not bought yet";
    return maxTier ? `Tier ${tier} of ${maxTier}` : "Unlocked";
  };

  return (
    <section>
      <p className="mb-4">
        <span className="ic-figure-sm">
          {ownedCount} of {upgrades.length}
        </span>{" "}
        <span className="ic-soft">clan upgrades unlocked</span>
      </p>
      <ul className="ic-ugrid">
        {upgrades.map(({ id, name, image, tier, maxTier }) => (
          <li
            key={id}
            data-tier={getUpgradeTier(tier, maxTier ?? 1)}
            className={`ic-up ${tier > 0 ? "" : "ic-up-off"}`}
          >
            <Pic src={`/gameimages/clan_upgrade_${image}.png`} size={40} />
            <div className="min-w-0">
              <p className="ic-strong">{name}</p>
              <p
                className={`ic-cap mt-0.5 font-medium ${tier > 0 ? "ic-t" : "ic-muted"}`}
              >
                {getStatus(tier, maxTier)}
              </p>
              {maxTier && tier > 0 && tier < maxTier && (
                <Bar
                  value={(tier / maxTier) * 100}
                  label={`${name}: ${tier} of ${maxTier}`}
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
