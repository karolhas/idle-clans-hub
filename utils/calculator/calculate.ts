import {
    CalculatorState,
    SkillBoosts,
    SkillItem,
    SkillType,
} from '@/types/calculator.types';
import {
    CLAN_HOUSE_TIERS,
    CONSUMABLES,
    GATHERING_SKILLS,
    LEVEL_TO_XP,
    OUTFIT_PIECES,
    PERSONAL_HOUSE_TIERS,
    SKILL_CAPES,
    T1_SCROLLS,
    T2_SCROLLS,
    T3_SCROLLS,
    TOOLS_BY_SKILL,
} from '@/utils/gamedata/calculator-constants';
import { SKILL_ITEMS_MAP } from '@/utils/gamedata/skill-items';
import {
    DAILY_BOOST_PERCENT,
    DAILY_BOOST_SHARE,
    secondsWithDailyBoost,
} from './dailyBoost';
import { getLevel } from '@/utils/common/calculations/xpCalculations';
import { getPlunderSuccessChance } from './plundering';

// Boost values follow https://idleclans.wiki/w/Boosts
const MAX_SPEED_BOOST = 80;
const GATHERERS_SPEED = 5;
const TROWEL_SPEED = 5;
const CHISEL_XP = 10;
const OFFER_GOLD = 10;
const NEGOTIATION_GOLD = 5;
const PRESTIGIOUS_WOODWORKING_GOLD = 10;
const TRICKERY_CHANCE = 0.25;
const GLOVES_DOUBLE_LOOT = 0.05;
const BETTER_GATHERER_XP = 0.25;
const LAMP_COAL_CHANCE = 0.2;
const MALLET_PLANK_CHANCE = 0.1;
const FORGERY_SAVE_CHANCE = 0.1;
const BREWSPOON_SAVING = 0.1;
const DELICATE_MANUFACTURING_SAVING = 0.2;
const ARROW_CRAFTER_LOOT = 0.1;
const TREASURE_HUNTER_CHESTS = 1.5;

const LAMP_ORES = [
    'Gold',
    'Platinum',
    'Meteorite',
    'Diamond',
    'Titanium',
    'Obsidian',
    'Amethyst',
];
const PLANK_BARGAIN_DISCOUNT = [0, 0.3, 0.6, 1];

const POTION_MINUTES = 10;
const FORGERY_MINUTES = 3;

// Chance in % at task level 10 / 1.033, chance of a boss key with agility gloves
const CHESTS = [
    { name: 'Common', chance: 0.015, keyChance: 0.75 },
    { name: 'Rare', chance: 0.003, keyChance: 0.5 },
    { name: 'Exceptional', chance: 0.0005, keyChance: 0.25 },
];

export interface ResultRow {
    label: string;
    total: number;
    perHour?: number;
}

export interface CalculationResult {
    item: SkillItem;
    /** Gemstones and scrolls: no timer, so speed boosts raise XP instead. */
    instant: boolean;
    sellsForGold: boolean;
    xpBoost: number;
    speedBoost: number;
    goldBoost: number;
    dailyBoost: boolean;
    /** Plundering only, in %. */
    successChance: number | null;
    /** Average XP per action without and with the daily boost. */
    xpPerAction: number;
    xpPerActionBoosted: number;
    secondsPerAction: number;
    goldPerAction: number;
    actionsPerHour: number;
    /** Average loot per action compared to the base amount. */
    lootMultiplier: number;
    /** Share of the materials still used when some can be saved. */
    materialMultiplier: number;
    /** Fishing: chance that the fish is cooked automatically, 0 to 1. */
    cookChance: number;
    /** Gold paid per action after discounts. */
    goldCostPerAction: number;
    itemsPerHour: number | null;
    totalItems: number | null;
    goldPerHour: number;
    xpPerHour: number;
    xpPerHourBoosted: number;
    xpPerHourAverage: number;
    actions: number;
    totalSeconds: number;
    totalSecondsWithoutDaily: number;
    totalGold: number;
    extras: ResultRow[];
    materials: ResultRow[];
}

const boostOf = <T extends { value: string | number; boost: number }>(
    options: T[] | undefined,
    value: string | number
) => options?.find((o) => o.value === value)?.boost ?? 0;

// Tolerates float noise such as 10.0000001 actions
const ceil = (value: number) => Math.ceil(value - 1e-6);

function getScrollBoost(boosts: SkillBoosts): number {
    const scrolls =
        boostOf(T1_SCROLLS, boosts.t1Scrolls) +
        boostOf(T2_SCROLLS, boosts.t2Scrolls) +
        boostOf(T3_SCROLLS, boosts.t3Scrolls);
    return scrolls * (boosts.knowledgePotion ? 1.5 : 1);
}

function findItem(skill: SkillType, name: string) {
    return SKILL_ITEMS_MAP[skill].find((i) => i.name === name);
}

export function calculateResults(
    state: CalculatorState
): CalculationResult | null {
    const {
        currentSkill: skill,
        generalBuffs,
        gatheringBuffs,
        upgradeBuffs,
        playerSkillExperiences,
    } = state;
    const boosts = state.skillBoosts[skill];
    const item = state.selectedItem
        ? findItem(skill, state.selectedItem)
        : undefined;
    if (!item) return null;

    const isRefinement = item.category === 'Refinement';
    const instant = isRefinement || item.seconds === 0;
    const isGathering = GATHERING_SKILLS.includes(skill);
    const isTopTier = /^(Astronomical|Otherworldly)/.test(item.name);
    const isBar = skill === 'smithing' && item.category === 'Bars';
    const levelOf = (s: SkillType) =>
        getLevel(playerSkillExperiences[s] || 0);

    // --- Gear: speed for timed tasks, XP for instant ones ---
    const gearBoost =
        boostOf(TOOLS_BY_SKILL[skill], boosts.tool) +
        getScrollBoost(boosts) +
        Math.max(
            boostOf(SKILL_CAPES, boosts.skillCape),
            boostOf(SKILL_CAPES, generalBuffs.completionistCape)
        ) +
        boostOf(OUTFIT_PIECES, boosts.outfitPieces);

    // --- XP ---
    const sharedXpBoost =
        boostOf(CLAN_HOUSE_TIERS, generalBuffs.clanHouse) +
        boostOf(PERSONAL_HOUSE_TIERS, generalBuffs.personalHouse) +
        generalBuffs.holidayEvent +
        generalBuffs.bonusExperience;
    const consumableBoost = instant
        ? 0
        : boostOf(CONSUMABLES, boosts.consumable);
    const instantBoost = instant
        ? gearBoost + (isRefinement && boosts.guardiansTool ? CHISEL_XP : 0)
        : 0;
    const xpBoost = sharedXpBoost + consumableBoost + instantBoost;

    // --- Speed ---
    const speedBoost = instant
        ? 0
        : Math.min(
              MAX_SPEED_BOOST,
              gearBoost +
                  (skill === 'farming' && boosts.guardiansTool
                      ? TROWEL_SPEED
                      : 0) +
                  (isGathering && generalBuffs.gatherers ? GATHERERS_SPEED : 0)
          );
    const secondsPerAction = instant
        ? 0
        : item.seconds * (1 - speedBoost / 100);
    const actionsPerHour = secondsPerAction > 0 ? 3600 / secondsPerAction : 0;

    // --- Loot ---
    let doubleLootChance = 0;
    if (skill === 'fishing') doubleLootChance = gatheringBuffs.theFisherman * 0.2;
    if (skill === 'woodcutting')
        doubleLootChance = gatheringBuffs.theLumberjack * 0.2;
    if (skill === 'foraging')
        doubleLootChance = gatheringBuffs.powerForager * 0.1;

    const glovesMultiplier =
        boosts.gloves === 'skilling' &&
        !instant &&
        skill !== 'agility' &&
        !(skill === 'smithing' && isTopTier)
            ? 1 + GLOVES_DOUBLE_LOOT
            : 1;
    const successChance =
        skill === 'plundering'
            ? getPlunderSuccessChance(
                  item,
                  playerSkillExperiences,
                  generalBuffs.groupEffort
              )
            : null;
    const success = successChance === null ? 1 : successChance / 100;
    const arrowBonus =
        item.category === 'Ammunition' && upgradeBuffs.arrowCrafter
            ? 1 + ARROW_CRAFTER_LOOT
            : 1;
    const lootMultiplier =
        (1 + doubleLootChance) * glovesMultiplier * arrowBonus * success;
    const givesItems =
        skill === 'plundering' || (!instant && item.goldValue > 0);
    const itemsPerAction = (item.amount ?? 1) * lootMultiplier;

    // --- XP per action ---
    const betterGatherer =
        (skill === 'fishing' && upgradeBuffs.betterFisherman) ||
        (skill === 'woodcutting' && upgradeBuffs.betterLumberjack);
    const baseXpPerAction =
        item.exp *
        success *
        (1 + (betterGatherer ? doubleLootChance * BETTER_GATHERER_XP : 0));

    // Extra coal gives its own XP, which the mining consumable does not raise
    const coal =
        skill === 'mining' &&
        boosts.guardiansTool &&
        LAMP_ORES.includes(item.name)
            ? findItem('mining', 'Coal')
            : undefined;
    const coalXp = coal ? coal.exp * LAMP_COAL_CHANCE : 0;

    const xpWith = (daily: number) =>
        baseXpPerAction * (1 + (xpBoost + daily) / 100) +
        coalXp * (1 + (sharedXpBoost + daily) / 100);
    const xpPerAction = xpWith(0);
    const xpPerActionBoosted = xpWith(boosts.xpBoost ? DAILY_BOOST_PERCENT : 0);

    // --- Target ---
    const xpNeeded = Math.max(
        0,
        (LEVEL_TO_XP[state.targetLevel] || 0) - state.currentExp
    );
    const plainActions = ceil(xpNeeded / xpPerAction);
    let actions = plainActions;
    if (boosts.xpBoost) {
        actions = instant
            ? ceil(xpNeeded / xpPerActionBoosted)
            : ceil(
                  secondsWithDailyBoost(
                      xpNeeded,
                      xpPerAction / secondsPerAction,
                      xpPerActionBoosted / secondsPerAction
                  ) / secondsPerAction
              );
    }
    const totalSeconds = actions * secondsPerAction;

    // --- Gold ---
    const vendorBoost =
        (generalBuffs.offerTheyCanRefuse ? OFFER_GOLD : 0) +
        (boosts.negotiationPotion || upgradeBuffs.lastNegotiation
            ? NEGOTIATION_GOLD
            : 0);
    const plankVendorBoost =
        vendorBoost +
        (upgradeBuffs.prestigiousWoodworking ? PRESTIGIOUS_WOODWORKING_GOLD : 0);
    const itemVendorBoost =
        skill === 'carpentry' ? plankVendorBoost : vendorBoost;
    const usesTrickery = isGathering && boosts.trickeryPotion;
    const goldBoost =
        itemVendorBoost + (usesTrickery ? TRICKERY_CHANCE * 100 : 0);

    const extras: ResultRow[] = [];
    const addExtra = (label: string, perAction: number) =>
        extras.push({
            label,
            perHour: perAction * actionsPerHour,
            total: perAction * actions,
        });
    const materials: ResultRow[] = [];
    const addMaterial = (label: string, perAction: number) =>
        materials.push({ label, total: perAction * actions });

    // XP in other skills averages the daily boost over the whole day
    const sideXpMultiplier =
        1 +
        (sharedXpBoost +
            (boosts.xpBoost ? DAILY_BOOST_PERCENT * DAILY_BOOST_SHARE : 0)) /
            100;

    let sellValue = item.goldValue;
    let sideGold = 0;
    let cookChance = 0;
    let materialMultiplier = 1;
    let goldCostPerAction = 0;

    if (skill === 'fishing') {
        const cooked = findItem('cooking', item.name);
        cookChance =
            cooked && levelOf('cooking') >= cooked.level
                ? gatheringBuffs.efficientFisherman * 0.1
                : 0;
        if (cooked && cookChance > 0) {
            sellValue =
                item.goldValue * (1 - cookChance) +
                cooked.goldValue * cookChance;
            addExtra(
                'Cooking XP',
                cookChance * (item.cookingExp ?? 0) * sideXpMultiplier
            );
            addExtra('Cooked Fish', cookChance * itemsPerAction);
        }
    }

    if (skill === 'woodcutting' && boosts.guardiansTool) {
        const plank = findItem(
            'carpentry',
            item.name === 'Ignis' ? 'Ignis Heartwood' : item.name
        );
        if (plank) {
            const chance = MALLET_PLANK_CHANCE / (plank.logsNeeded ?? 1);
            addExtra('Planks', chance * glovesMultiplier);
            if (levelOf('carpentry') >= plank.level) {
                addExtra(
                    'Carpentry XP',
                    chance * plank.exp * sideXpMultiplier
                );
            }
            sideGold +=
                chance *
                glovesMultiplier *
                plank.goldValue *
                (1 + plankVendorBoost / 100);
        }
    }

    if (coal) {
        addExtra('Coal', LAMP_COAL_CHANCE * glovesMultiplier);
        sideGold +=
            LAMP_COAL_CHANCE *
            glovesMultiplier *
            coal.goldValue *
            (1 + vendorBoost / 100);
    }

    const goldPerAction =
        lootMultiplier *
            (sellValue * (1 + itemVendorBoost / 100) +
                (usesTrickery ? item.goldValue * TRICKERY_CHANCE : 0)) +
        sideGold;

    if (item.relic) {
        addExtra(
            item.relic,
            ((item.relicChance ?? 0) / 100) * glovesMultiplier
        );
    }

    // --- Materials and savings ---
    if (skill === 'smithing') {
        const units = item.oreBarsNeeded ?? 0;
        const tin = item.tinNeeded ?? 0;
        let saveChance = 0;
        if (!isTopTier) {
            if (isBar) saveChance = gatheringBuffs.smeltingMagic * 0.1;
            else if (boosts.forgeryPotion) saveChance = FORGERY_SAVE_CHANCE;
        }
        materialMultiplier = 1 - saveChance;
        addMaterial(isBar ? 'Ores' : 'Bars', units * (1 - saveChance));
        if (tin) addMaterial('Tin Ores', tin * (1 - saveChance));
        if (item.coalNeeded) addMaterial('Coal', item.coalNeeded);
        if (saveChance > 0) {
            addExtra(
                isBar ? 'Ores Saved' : 'Bars Saved',
                (units + tin) * saveChance
            );
        }
    }
    if (skill === 'farming') {
        const saveChance = gatheringBuffs.farmingTrickery * 0.1;
        materialMultiplier = 1 - saveChance;
        addMaterial('Seeds', materialMultiplier);
        if (saveChance > 0) addExtra('Seeds Saved', saveChance);
    }
    if (skill === 'carpentry') {
        addMaterial('Logs', item.logsNeeded ?? 1);
    }
    if (item.goldCost) {
        const discount =
            skill === 'carpentry'
                ? PLANK_BARGAIN_DISCOUNT[gatheringBuffs.plankBargain] ?? 0
                : 0;
        goldCostPerAction = item.goldCost * (1 - discount);
        addMaterial('Gold Cost', goldCostPerAction);
    }
    if (item.flaxNeeded) {
        if (upgradeBuffs.delicateManufacturing && !isTopTier)
            materialMultiplier = 1 - DELICATE_MANUFACTURING_SAVING;
        addMaterial(
            item.name.replace(/ (Robe|Trousers)$/, ' Flax'),
            item.flaxNeeded * materialMultiplier
        );
    }
    // The Treasury Key is only used up by a successful plunder
    const ingredientShare =
        success *
        (skill === 'brewing' && boosts.guardiansTool
            ? 1 - BREWSPOON_SAVING
            : 1);
    if (skill === 'brewing' || skill === 'plundering')
        materialMultiplier = ingredientShare;
    Object.entries(item.ingredients ?? {}).forEach(([name, amount]) =>
        addMaterial(name, amount * ingredientShare)
    );

    // --- Chests and boss keys ---
    if (!instant && (skill === 'agility' || boosts.gloves === 'agility')) {
        const chestMultiplier =
            (item.level / 10) *
            1.033 *
            (skill === 'agility' && boosts.gloves === 'treasureHunter'
                ? TREASURE_HUNTER_CHESTS
                : 1);
        let keys = 0;
        CHESTS.forEach(({ name, chance, keyChance }) => {
            const perAction = (chance / 100) * chestMultiplier;
            const asKey = boosts.gloves === 'agility' ? keyChance : 0;
            keys += perAction * asKey;
            addExtra(`${name} Chests`, perAction * (1 - asKey));
        });
        if (keys > 0) addExtra('Boss Keys', keys);
    }

    // --- Potions ---
    if (!instant) {
        const duration =
            60 *
            (generalBuffs.potioneering ? 1.25 : 1) *
            (upgradeBuffs.responsibleDrinking ? 1.1 : 1);
        const addPotion = (name: string, minutes: number) =>
            materials.push({
                label: `${name} Potions`,
                total: ceil(totalSeconds / (minutes * duration)),
            });
        if (boosts.negotiationPotion && !upgradeBuffs.lastNegotiation)
            addPotion('Negotiation', POTION_MINUTES);
        if (usesTrickery) addPotion('Trickery', POTION_MINUTES);
        if (boosts.knowledgePotion)
            addPotion('Ancient Knowledge', POTION_MINUTES);
        if (skill === 'smithing' && boosts.forgeryPotion && !isBar && !isTopTier)
            addPotion('Forgery', FORGERY_MINUTES);
    }

    return {
        item,
        instant,
        sellsForGold: !isRefinement && item.goldValue > 0,
        xpBoost,
        speedBoost,
        goldBoost,
        dailyBoost: boosts.xpBoost,
        successChance,
        xpPerAction,
        xpPerActionBoosted,
        secondsPerAction,
        goldPerAction,
        actionsPerHour,
        lootMultiplier,
        materialMultiplier,
        cookChance,
        goldCostPerAction,
        itemsPerHour: givesItems ? itemsPerAction * actionsPerHour : null,
        totalItems: givesItems ? itemsPerAction * actions : null,
        goldPerHour: goldPerAction * actionsPerHour,
        xpPerHour: xpPerAction * actionsPerHour,
        xpPerHourBoosted: xpPerActionBoosted * actionsPerHour,
        xpPerHourAverage:
            (xpPerActionBoosted * DAILY_BOOST_SHARE +
                xpPerAction * (1 - DAILY_BOOST_SHARE)) *
            actionsPerHour,
        actions,
        totalSeconds,
        totalSecondsWithoutDaily: plainActions * secondsPerAction,
        totalGold: goldPerAction * actions,
        extras,
        materials: materials.filter((m) => m.total > 0),
    };
}
