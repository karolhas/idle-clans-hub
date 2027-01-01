"use client";

import FoldPanel from "@/components/ui/FoldPanel";
import Select from "@/components/ui/Select";
import Toggle from "@/components/ui/Toggle";
import { capitalize } from "@/utils/format";
import { SKILLS_WITHOUT_SALES } from "@/utils/gamedata/calculator-constants";
import { BUFF_TIERS_MAP } from "@/utils/gamedata/gathering-buff-tiers";
import {
  GatheringBuffs as GatheringBuffsState,
  SkillType,
  UpgradeBuffs,
} from "@/types/calculator.types";
import { useCalculator } from "./CalculatorContext";

const WIKI_URL = "https://idleclans.wiki/w/";

interface TierUpgrade {
  key: keyof GatheringBuffsState;
  label: string;
  page: string;
}

interface OwnedUpgrade {
  key: keyof UpgradeBuffs;
  label: string;
  effect: string;
  page: string;
}

const TIER_UPGRADES: Partial<Record<SkillType, TierUpgrade[]>> = {
  fishing: [
    { key: "theFisherman", label: "The Fisherman", page: "The_fisherman" },
    {
      key: "efficientFisherman",
      label: "Most Efficient Fisherman",
      page: "Most_efficient_fisherman",
    },
  ],
  woodcutting: [
    { key: "theLumberjack", label: "The Lumberjack", page: "The_lumberjack" },
  ],
  foraging: [
    { key: "powerForager", label: "Power Forager", page: "Power_forager" },
  ],
  farming: [
    {
      key: "farmingTrickery",
      label: "Farming Trickery",
      page: "Farming_trickery",
    },
  ],
  smithing: [
    { key: "smeltingMagic", label: "Smelting Magic", page: "Smelting_magic" },
  ],
  carpentry: [
    { key: "plankBargain", label: "Plank Bargain", page: "Plank_bargain" },
  ],
};

const OWNED_UPGRADES: Partial<Record<SkillType, OwnedUpgrade[]>> = {
  fishing: [
    {
      key: "betterFisherman",
      label: "Better Fisherman",
      effect: "25% XP from the extra fish of The Fisherman",
      page: "Better_fisherman",
    },
  ],
  woodcutting: [
    {
      key: "betterLumberjack",
      label: "Better Lumberjack",
      effect: "25% XP from the extra logs of The Lumberjack",
      page: "Better_lumberjack",
    },
  ],
  carpentry: [
    {
      key: "prestigiousWoodworking",
      label: "Prestigious Woodworking",
      effect: "+10% gold from planks",
      page: "Prestigious_woodworking",
    },
  ],
  crafting: [
    {
      key: "arrowCrafter",
      label: "Arrow Crafter",
      effect: "+10% arrows",
      page: "Arrow_crafter",
    },
    {
      key: "delicateManufacturing",
      label: "Delicate Manufacturing",
      effect: "20% less flax",
      page: "Delicate_manufacturing",
    },
  ],
};

const SHARED_UPGRADES: OwnedUpgrade[] = [
  {
    key: "lastNegotiation",
    label: "Last Negotiation",
    effect: "+5% gold without the potion",
    page: "Last_negotiation",
  },
  {
    key: "responsibleDrinking",
    label: "Responsible Drinking",
    effect: "potions last 10% longer",
    page: "Responsible_drinking",
  },
];

function WikiLink({ page, label }: { page: string; label: string }) {
  return (
    <a
      href={`${WIKI_URL}${page}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} on the wiki`}
      className="ic-link"
    >
      Wiki
    </a>
  );
}

export default function GatheringBuffs() {
  const { state, setGatheringBuff, setUpgradeBuff } = useCalculator();
  const { gatheringBuffs, upgradeBuffs, currentSkill } = state;

  const tierUpgrades = TIER_UPGRADES[currentSkill] ?? [];
  const ownedUpgrades = [
    ...(OWNED_UPGRADES[currentSkill] ?? []),
    ...SHARED_UPGRADES.filter(({ key }) =>
      key === "lastNegotiation"
        ? !SKILLS_WITHOUT_SALES.includes(currentSkill)
        : currentSkill !== "enchanting", // Enchanting has no timer
    ),
  ];

  if (tierUpgrades.length + ownedUpgrades.length === 0) return null;

  const owned = [
    ...tierUpgrades
      .filter(({ key }) => gatheringBuffs[key] > 0)
      .map(({ key, label }) => `${label} T${gatheringBuffs[key]}`),
    ...ownedUpgrades
      .filter(({ key }) => upgradeBuffs[key])
      .map(({ label }) => label),
  ];

  return (
    <FoldPanel title="Player upgrades" summary={owned.join(", ") || "None on"}>
      {tierUpgrades.length > 0 && (
        <div className="ic-form mb-4">
          {tierUpgrades.map(({ key, label, page }) => (
            <Select
              key={key}
              id={key}
              label={label}
              note={<WikiLink page={page} label={label} />}
              value={String(gatheringBuffs[key])}
              onChange={(tier) => setGatheringBuff(key, Number(tier))}
              options={BUFF_TIERS_MAP[key].map(({ value, effect }) => ({
                value,
                label: `${value === "0" ? "None" : `T${value}`}${
                  effect ? ` (${effect})` : ""
                }`,
              }))}
            />
          ))}
        </div>
      )}
      <div className="ic-stack !gap-3">
        {ownedUpgrades.map(({ key, label, effect, page }) => (
          <Toggle
            key={key}
            label={label}
            note={
              <>
                {capitalize(effect)}. <WikiLink page={page} label={label} />
              </>
            }
            isOn={upgradeBuffs[key]}
            onChange={(isOn) => setUpgradeBuff(key, isOn)}
          />
        ))}
      </div>
    </FoldPanel>
  );
}
