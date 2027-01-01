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
import {
    activateLoadout,
    findLoadout,
    getSkillKey,
    type SavedLoadouts,
} from '@/utils/calculator/loadouts';
import {
    ALL_SKILLS,
    applyPlayer,
    buildSkillBoosts,
    INITIAL_CALCULATOR_STATE,
} from '@/utils/calculator/playerState';
import { getGearBoosts, getLoadoutBoosts } from '@/utils/calculator/skillLoadout';
import { loadoutStore } from '@/lib/store/loadouts';
import { getTargetFor } from '@/utils/calculator/targetLevel';
import { Player } from '@/types/player.types';

// Create the context
const CalculatorContext = createContext<CalculatorContextType | undefined>(
    undefined
);

const findSkillLoadout = (
    { list, active }: SavedLoadouts,
    player: Player,
    skill: SkillType
) => findLoadout(list, active[getSkillKey(player.username, skill)]);

// Create a provider component
export function CalculatorProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [state, setState] = useState<CalculatorState>(INITIAL_CALCULATOR_STATE);
    const [player, setPlayer] = useState<Player>();
    const savedLoadouts = loadoutStore.use();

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

    const setCurrentSkill = (skill: SkillType) => {
        setState((prev) => {
            const currentExp = prev.playerSkillExperiences[skill] || 0;
            return {
                ...prev,
                currentSkill: skill,
                currentExp,
                targetLevel: getTargetFor(currentExp, prev.targetLevel),
            };
        });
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
        setState(INITIAL_CALCULATOR_STATE);
    };

    const loadPlayerData = useCallback((playerData: Player) => {
        setPlayer(playerData);
        const saved = loadoutStore.get();
        setState((prev) => {
            const next = applyPlayer(prev, playerData);
            const skillBoosts = { ...next.skillBoosts };
            ALL_SKILLS.forEach((skill) => {
                const loadout = findSkillLoadout(saved, playerData, skill);
                if (loadout) {
                    skillBoosts[skill] = {
                        ...skillBoosts[skill],
                        ...getLoadoutBoosts(loadout, skill),
                    };
                }
            });
            return { ...next, skillBoosts };
        });
    }, []);

    const chooseSkillLoadout = (name: string | undefined) => {
        if (!player) return;
        const skill = state.currentSkill;
        const saved = loadoutStore.get();
        const loadout = findLoadout(saved.list, name);
        loadoutStore.set(
            activateLoadout(
                saved,
                getSkillKey(player.username, skill),
                loadout?.name
            )
        );
        setState((prev) => ({
            ...prev,
            skillBoosts: {
                ...prev.skillBoosts,
                [skill]: {
                    ...prev.skillBoosts[skill],
                    // Potions and food stay as chosen, only the gear changes
                    ...getGearBoosts(buildSkillBoosts(player)[skill]),
                    ...(loadout && getLoadoutBoosts(loadout, skill)),
                },
            },
        }));
    };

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
        username: player?.username,
        skillLoadout:
            player &&
            findSkillLoadout(savedLoadouts, player, state.currentSkill)?.name,
        chooseSkillLoadout,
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
