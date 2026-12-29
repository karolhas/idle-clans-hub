'use client';

import { createContext, useContext, useState, useCallback } from 'react';
import {
    CalculatorContext as CalculatorContextType,
    CalculatorState,
    GeneralBuffs,
    GatheringBuffs,
    PotionsState,
    SkillBoosts,
    SkillType,
    UpgradeBuffs,
} from '@/types/calculator.types';
import { INITIAL_SKILL_BOOSTS } from '@/utils/gamedata/calculator-constants';
import { ALL_SKILLS, applyPlayer } from '@/utils/calculator/playerState';
import { Player } from '@/types/player.types';

const initialSkillBoosts = ALL_SKILLS.reduce(
    (acc, skill) => {
        acc[skill] = { ...INITIAL_SKILL_BOOSTS };
        return acc;
    },
    {} as Record<SkillType, SkillBoosts>
);

const initialState: CalculatorState = {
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

// Create the context
const CalculatorContext = createContext<CalculatorContextType | undefined>(
    undefined
);

// Create a provider component
export function CalculatorProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [state, setState] = useState<CalculatorState>(initialState);

    // Setters
    const setGeneralBuff = useCallback(
        (key: keyof GeneralBuffs, value: string | number | boolean) => {
            setState((prev) => ({
                ...prev,
                generalBuffs: {
                    ...prev.generalBuffs,
                    [key]: value,
                },
            }));
        },
        []
    );

    const setGatheringBuff = useCallback(
        (key: keyof GatheringBuffs, value: number) => {
            setState((prev) => ({
                ...prev,
                gatheringBuffs: {
                    ...prev.gatheringBuffs,
                    [key]: value,
                },
            }));
        },
        []
    );

    const setUpgradeBuff = useCallback(
        (key: keyof UpgradeBuffs, value: boolean) => {
            setState((prev) => ({
                ...prev,
                upgradeBuffs: {
                    ...prev.upgradeBuffs,
                    [key]: value,
                },
            }));
        },
        []
    );

    const setPotion = (
        potionName: keyof PotionsState,
        key: 'active' | 'cost',
        value: boolean | number
    ) => {
        setState((prev) => ({
            ...prev,
            potions: {
                ...prev.potions,
                [potionName]: {
                    ...prev.potions[potionName],
                    [key]: value,
                },
            },
        }));
    };

    // Helper function to update current exp based on current skill
    const updateCurrentSkillExp = (skill: SkillType) => {
        setState((prev) => {
            const skillExp =
                prev.playerSkillExperiences[skill.toLowerCase()] || 0;
            return {
                ...prev,
                currentExp: skillExp,
            };
        });
    };

    const setCurrentSkill = (skill: SkillType) => {
        setState((prev) => ({
            ...prev,
            currentSkill: skill,
        }));

        // Update experience after setting the skill
        updateCurrentSkillExp(skill);
    };

    const setSkillBoost = (
        skill: SkillType,
        key: keyof SkillBoosts,
        value: string | number | boolean
    ) => {
        setState((prev) => ({
            ...prev,
            skillBoosts: {
                ...prev.skillBoosts,
                [skill]: {
                    ...prev.skillBoosts[skill],
                    [key]: value,
                },
            },
        }));
    };

    const setCurrentExp = (exp: number) => {
        setState((prev) => ({
            ...prev,
            currentExp: exp,
        }));
    };

    const setTargetLevel = (level: number) => {
        setState((prev) => ({
            ...prev,
            targetLevel: level,
        }));
    };

    const setSelectedItem = (itemName: string | null) => {
        setState((prev) => ({
            ...prev,
            selectedItem: itemName,
        }));
    };

    const resetCalculator = () => {
        setState(initialState);
    };

    const loadPlayerData = useCallback((playerData: Player) => {
        setState((prev) => applyPlayer(prev, playerData));
    }, []);

    const contextValue: CalculatorContextType = {
        state,
        setGeneralBuff,
        setGatheringBuff,
        setUpgradeBuff,
        setPotion,
        setCurrentSkill,
        setSkillBoost,
        setCurrentExp,
        setTargetLevel,
        setSelectedItem,
        resetCalculator,
        loadPlayerData,
    };

    return (
        <CalculatorContext.Provider value={contextValue}>
            {children}
        </CalculatorContext.Provider>
    );
}

// Create a hook to use the context
export function useCalculator() {
    const context = useContext(CalculatorContext);
    if (context === undefined) {
        throw new Error(
            'useCalculator must be used within a CalculatorProvider'
        );
    }
    return context;
}
