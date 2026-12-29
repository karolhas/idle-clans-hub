"use client";

import { useCalculator } from "./CalculatorContext";
import { SKILLS_WITHOUT_SALES } from "@/utils/gamedata/calculator-constants";
import { BUFF_TIERS_MAP } from "@/utils/gamedata/gathering-buff-tiers";
import {
  GatheringBuffs as GatheringBuffsState,
  SkillType,
  UpgradeBuffs,
} from "@/types/calculator.types";
import { BsInfoCircleFill } from "react-icons/bs";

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
      className="inline-block ml-1 text-gray-400 hover:text-emerald-400 transition-colors"
    >
      <BsInfoCircleFill className="inline-block" size={14} />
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

  return (
    <div className="bg-black/60 p-6 rounded-2xl border-2 border-white/10 relative backdrop-blur-md shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group">
      <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors mb-6 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-teal-500"></span>
        Player Upgrades
      </h2>

      <div className="space-y-4">
        {tierUpgrades.map(({ key, label, page }) => (
          <div key={key}>
            <div className="mb-2 text-sm font-medium text-gray-400">
              <label htmlFor={key}>{label}</label>
              <WikiLink page={page} label={label} />
            </div>
            <select
              id={key}
              value={gatheringBuffs[key]}
              onChange={(e) => setGatheringBuff(key, Number(e.target.value))}
              className="w-full px-4 py-2.5 bg-black/90 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500/50 transition-all"
            >
              {BUFF_TIERS_MAP[key].map((tier) => (
                <option key={tier.value} value={tier.value}>
                  {tier.value === "0" ? "None" : `T${tier.value}`}
                  {tier.effect ? ` (${tier.effect})` : ""}
                </option>
              ))}
            </select>
          </div>
        ))}

        {ownedUpgrades.map(({ key, label, effect, page }) => (
          <div
            key={key}
            className="flex items-center p-3 bg-black/60 rounded-lg border border-white/5"
          >
            <input
              id={key}
              type="checkbox"
              checked={upgradeBuffs[key]}
              onChange={(e) => setUpgradeBuff(key, e.target.checked)}
              className="h-4 w-4 shrink-0 text-teal-500 border-white/10 rounded focus:ring-teal-500/50 bg-black/60"
            />
            <div className="ml-3 text-sm text-gray-300">
              <label htmlFor={key}>
                {label} ({effect})
              </label>
              <WikiLink page={page} label={label} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
