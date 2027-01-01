export type SkillType =
    | 'crafting'
    | 'mining'
    | 'smithing'
    | 'carpentry'
    | 'farming'
    | 'foraging'
    | 'cooking'
    | 'enchanting'
    | 'woodcutting'
    | 'agility'
    | 'fishing'
    | 'plundering'
    | 'brewing'
    | 'invocation';

export interface ToolTier {
    name: string;
    value: string;
    boost: number;
}

export interface ClanHouseTier {
    name: string;
    value: string;
    boost: number;
}

export interface PersonalHouseTier {
    name: string;
    value: string;
    boost: number;
}

export interface ScrollTier {
    name: string;
    value: string;
    boost: number;
}

export interface SkillCapeTier {
    name: string;
    value: string;
    boost: number;
}

export interface OutfitPieces {
    value: number;
    boost: number;
}

export interface Consumable {
    name: string;
    value: string;
    boost: number;
}

export interface BoostOption {
    name: string;
    label: string;
    options: { name: string; value: string; boost: number }[];
}

export interface SkillItem {
    name: string;
    level: number;
    exp: number;
    seconds: number;
    expPerSecond: number;
    goldValue: number;
    goldPerSecond: number;
    category?: string;
    /** Items made per action when it is more than one; goldValue covers all of them. */
    amount?: number;
    /** Extra materials used per action. */
    ingredients?: Record<string, number>;
    /** Gold paid per action. */
    goldCost?: number;
    /** Carpentry: logs per plank when it is more than one. */
    logsNeeded?: number;
    /** Fishing: Cooking XP when the fish is cooked automatically. */
    cookingExp?: number;
    /** Crafting: flax used per action. */
    flaxNeeded?: number;
    /** Smithing: ores (bars category) or bars (everything else) per action. */
    oreBarsNeeded?: number;
    coalNeeded?: number;
    tinNeeded?: number;
    /** Plundering: success chance in % before skill levels count. */
    baseSuccess?: number;
    /** Plundering: skills that raise the success chance and the level they cap at. */
    successSkills?: Partial<Record<SkillType | 'magic', number>>;
    /** Plundering: success chance in % for the current player. */
    successChance?: number;
    /** Invocation: relic found at the site and its chance in %. */
    relic?: string;
    relicChance?: number;
}

export type Gloves = 'none' | 'skilling' | 'agility' | 'treasureHunter';

export interface SkillBoosts {
    tool: string;
    t3Scrolls: string;
    t2Scrolls: string;
    t1Scrolls: string;
    skillCape: string;
    outfitPieces: number;
    consumable: string;
    xpBoost: boolean;
    negotiationPotion: boolean;
    trickeryPotion: boolean;
    knowledgePotion: boolean;
    forgeryPotion: boolean;
    guardiansTool: boolean;
    gloves: Gloves;
}

export interface GeneralBuffs {
    clanHouse: string;
    personalHouse: string;
    completionistCape: string;
    /** Holiday event XP boost in %. */
    holidayEvent: number;
    /** Bonus experience set by the game developer in %. */
    bonusExperience: number;
    offerTheyCanRefuse: boolean;
    gatherers: boolean;
    groupEffort: boolean;
    potioneering: boolean;
}

export interface GatheringBuffs {
    theFisherman: number;
    powerForager: number;
    theLumberjack: number;
    efficientFisherman: number;
    farmingTrickery: number;
    smeltingMagic: number;
    plankBargain: number;
}

export interface UpgradeBuffs {
    arrowCrafter: boolean;
    responsibleDrinking: boolean;
    delicateManufacturing: boolean;
    lastNegotiation: boolean;
    prestigiousWoodworking: boolean;
    betterFisherman: boolean;
    betterLumberjack: boolean;
}

export interface PotionsState {
    negotiationPotion: {
        active: boolean;
        cost: number;
    };
    trickeryPotion: {
        active: boolean;
        cost: number;
    };
    knowledgePotion: {
        active: boolean;
        cost: number;
    };
}

export interface UpgradeTierInfo {
    name: string;
    value: string;
    effect: string;
}

export interface CalculatorState {
    generalBuffs: GeneralBuffs;
    gatheringBuffs: GatheringBuffs;
    upgradeBuffs: UpgradeBuffs;
    potions: PotionsState;
    currentSkill: SkillType;
    skillBoosts: Record<SkillType, SkillBoosts>;
    currentExp: number;
    targetLevel: number;
    selectedItem: string | null;
    playerSkillExperiences: Record<string, number>;
}

import { Player } from './player.types';

export interface CalculatorContext {
    state: CalculatorState;
    setGeneralBuff: (
        key: keyof GeneralBuffs,
        value: string | number | boolean
    ) => void;
    setGatheringBuff: (key: keyof GatheringBuffs, value: number) => void;
    setUpgradeBuff: (key: keyof UpgradeBuffs, value: boolean) => void;
    setPotion: (
        potionName: keyof PotionsState,
        key: 'active' | 'cost',
        value: boolean | number
    ) => void;
    setCurrentSkill: (skill: SkillType) => void;
    setSkillBoost: (
        skill: SkillType,
        key: keyof SkillBoosts,
        value: string | number | boolean
    ) => void;
    setCurrentExp: (exp: number) => void;
    setTargetLevel: (level: number) => void;
    setSelectedItem: (itemName: string | null) => void;
    resetCalculator: () => void;
    loadPlayerData: (playerData: Player) => void;
    /** Name of the loaded player. */
    username: string | undefined;
    /** Loadout whose gear fills in the boosts of the current skill. */
    skillLoadout: string | undefined;
    /** Without a name the boosts go back to those from the profile. */
    chooseSkillLoadout: (name: string | undefined) => void;
}
