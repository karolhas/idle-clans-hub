export interface Clan {
    memberName: string;
    memberDisplayName?: string | null;
    rank: number;
}

export interface ClanData {
    guildName?: string;
    clanName?: string; // <- lazy way to make naming work
    previousNames?: (string | null)[] | null;
    memberlist: Clan[];
    tag?: string;
    guildDescription?: string;
    guildLevel?: number;
    guildXp?: number;
    creationDate?: string;
    recruitmentStatus?: string;
    recruitmentMessage?: string;
    minimumTotalLevelRequired?: number;
    isRecruiting?: boolean;
    language?: string;
    serializedUpgrades?: string;
    repeatableUpgradeCounts?: Record<string, number> | null;
    houseId?: number;

    serializedSkills?: string;
    skills?: {
        [skillName: string]: number;
    };
}

export interface ClanLog {
    timestamp: string;
    message: string;
    memberUsername?: string;
    clanName?: string;
}
