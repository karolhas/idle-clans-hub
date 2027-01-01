//types
import { Upgrades } from './upgrades.types';
import { PvmStats } from './pvm.types';
import { Clan } from './clan.types';

export interface Equipment {
    [key: string]: string | number | null;
}

export interface EnchantmentBoosts {
    [key: string]: number;
}

export interface PlayerClan {
    [key: string]: unknown;
    serializedUpgrades?: string | number[];
    upgrades?: Record<string, number>;
}

export interface Player {
    memberlist?: Clan[];
    upgrades: Upgrades;
    /** The name the account was created with; clan logs only know this one. */
    userId?: string;
    username: string;
    previousNames?: (string | null)[] | null;
    equippedTitle?: string | null;
    roles?: string[] | null;
    creationDate?: string | null;
    gameMode: string;
    guildName: string | null;
    guildDisplayName?: string | null;
    guildJoinDate?: string | null;
    pvmStats: PvmStats;
    skillExperiences: {
        [key: string]: number;
    };
    totalLevel?: number;
    totalXp?: number;
    joinDate?: string;
    lastOnline?: string;
    hoursOffline?: number;
    taskNameOnLogout?: string;
    /** Name of the server while the player is online. */
    activeServerId?: string | null;
    equipment?: Equipment;
    enchantmentBoosts?: EnchantmentBoosts;
    clan?: PlayerClan;
}

/** A rare item that the game noted among a player's milestones. */
export interface RareDrop {
  itemId: number;
  /** In seconds. */
  timestamp: number;
}
