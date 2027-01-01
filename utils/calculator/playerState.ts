import {
    CalculatorState,
    SkillBoosts,
    SkillType,
} from '@/types/calculator.types';
import { Player } from '@/types/player.types';
import {
    CLAN_HOUSE_TIERS,
    CLAN_UPGRADE_IDS,
    INITIAL_SKILL_BOOSTS,
    PERSONAL_HOUSE_TIERS,
} from '@/utils/gamedata/calculator-constants';
import { getLevel } from '@/utils/common/calculations/xpCalculations';

export const ALL_SKILLS: SkillType[] = [
    'crafting', 'mining', 'smithing', 'carpentry', 'farming',
    'foraging', 'cooking', 'enchanting', 'woodcutting', 'agility',
    'fishing', 'plundering', 'brewing', 'invocation',
];

const initialSkillBoosts = ALL_SKILLS.reduce(
    (acc, skill) => {
        acc[skill] = { ...INITIAL_SKILL_BOOSTS };
        return acc;
    },
    {} as Record<SkillType, SkillBoosts>
);

/** Nothing owned and no player loaded. */
export const INITIAL_CALCULATOR_STATE: CalculatorState = {
    generalBuffs: {
        clanHouse: 'none',
        personalHouse: 'none',
        completionistCape: 'none',
        holidayEvent: 0,
        bonusExperience: 0,
        offerTheyCanRefuse: false,
        gatherers: false,
        groupEffort: false,
        potioneering: false,
    },
    gatheringBuffs: {
        theFisherman: 0,
        powerForager: 0,
        theLumberjack: 0,
        efficientFisherman: 0,
        farmingTrickery: 0,
        smeltingMagic: 0,
        plankBargain: 0,
    },
    upgradeBuffs: {
        arrowCrafter: false,
        responsibleDrinking: false,
        delicateManufacturing: false,
        lastNegotiation: false,
        prestigiousWoodworking: false,
        betterFisherman: false,
        betterLumberjack: false,
    },
    potions: {
        negotiationPotion: {
            active: false,
            cost: 0,
        },
        trickeryPotion: {
            active: false,
            cost: 0,
        },
        knowledgePotion: {
            active: false,
            cost: 0,
        },
    },
    currentSkill: 'crafting',
    skillBoosts: initialSkillBoosts,
    currentExp: 0,
    targetLevel: 120,
    selectedItem: null,
    playerSkillExperiences: {},
};

type ScrollCounts = Pick<SkillBoosts, 't1Scrolls' | 't2Scrolls' | 't3Scrolls'>;

/** Finds the (at most four) scrolls that add up to the boost in the profile. */
export function scrollsFromBoost(boost: number): ScrollCounts | null {
    for (let t3 = 4; t3 >= 0; t3--) {
        for (let t2 = 4 - t3; t2 >= 0; t2--) {
            for (let t1 = 4 - t3 - t2; t1 >= 0; t1--) {
                if (Math.abs(t3 * 5 + t2 * 3 + t1 * 1.5 - boost) < 0.01) {
                    return {
                        t1Scrolls: `${t1}`,
                        t2Scrolls: `${t2}`,
                        t3Scrolls: `${t3}`,
                    };
                }
            }
        }
    }
    return null;
}

export function buildSkillBoosts(player: Player): Record<SkillType, SkillBoosts> {
    return ALL_SKILLS.reduce((acc, skill) => {
        const level = getLevel(player.skillExperiences?.[skill] || 0);
        const tool =
            skill === 'enchanting' || level < 90
                ? 'none'
                : level >= 100
                  ? 't6'
                  : 't5';
        const scrolls = (player.enchantmentBoosts &&
            scrollsFromBoost(player.enchantmentBoosts[skill] ?? 0)) || {
            t3Scrolls: level >= 90 ? '4' : '0',
        };
        acc[skill] = { ...INITIAL_SKILL_BOOSTS, tool, ...scrolls };
        return acc;
    }, {} as Record<SkillType, SkillBoosts>);
}

/** Reads ids from "[21,19,16]", "21,19,16" or a plain array. */
export function parseClanUpgradeIds(value: unknown): Set<number> {
    const parts = Array.isArray(value)
        ? value
        : typeof value === 'string'
          ? value.match(/\d+/g) ?? []
          : [];
    return new Set(parts.map(Number));
}

/** State changes that follow from loading a player's profile. */
export function applyPlayer(
    state: CalculatorState,
    player: Player
): CalculatorState {
    const skillExperiences = player.skillExperiences || {};
    const upgrades: Partial<Player['upgrades']> = player.upgrades || {};
    const tier = (key: string) => upgrades[key] || 0;
    const owned = (key: string) => tier(key) > 0;

    const clanUpgrades = parseClanUpgradeIds(player.clan?.serializedUpgrades);
    const houseId = player.clan?.houseId;
    const clanHouse =
        typeof houseId === 'number' ? CLAN_HOUSE_TIERS[houseId + 1] : undefined;
    const personalHouse =
        PERSONAL_HOUSE_TIERS[tier('housing') || tier('personalHousing')];

    return {
        ...state,
        playerSkillExperiences: skillExperiences,
        currentExp: skillExperiences[state.currentSkill] || 0,
        skillBoosts: buildSkillBoosts(player),
        generalBuffs: {
            ...state.generalBuffs,
            clanHouse: clanHouse?.value ?? 'none',
            personalHouse: personalHouse?.value ?? 'none',
            offerTheyCanRefuse: clanUpgrades.has(
                CLAN_UPGRADE_IDS.offerTheyCanRefuse
            ),
            gatherers: clanUpgrades.has(CLAN_UPGRADE_IDS.gatherers),
            groupEffort: clanUpgrades.has(CLAN_UPGRADE_IDS.groupEffort),
            potioneering: clanUpgrades.has(CLAN_UPGRADE_IDS.potioneering),
        },
        gatheringBuffs: {
            theFisherman: tier('theFisherman'),
            powerForager: tier('powerForager'),
            theLumberjack: tier('theLumberjack'),
            efficientFisherman: tier('mostEfficientFisherman'),
            farmingTrickery: tier('farmingTrickery'),
            smeltingMagic: tier('smeltingMagic'),
            plankBargain: tier('plankBargain'),
        },
        upgradeBuffs: {
            arrowCrafter: owned('arrowCrafter'),
            responsibleDrinking: owned('responsibleDrinking'),
            delicateManufacturing: owned('delicateManufacturing'),
            lastNegotiation: owned('lastNegotiation'),
            prestigiousWoodworking: owned('prestigiousWoodworking'),
            betterFisherman: owned('betterFisherman'),
            betterLumberjack: owned('betterLumberjack'),
        },
    };
}
