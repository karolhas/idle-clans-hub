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

export interface ClanMemberExperience {
    /** Same name as memberName in the member list, also after a rename. */
    username: string;
    totalExperience: number;
    skills: Record<string, { experience: number; level: number }>;
}

/** XP gained by a clan within the last periodHours. */
export interface ClanExperience {
    periodHours: number;
    totalExperience: number;
    skillTotals: Record<string, number>;
    playerContributions: ClanMemberExperience[];
}

/** XP that one member gained for the clan within the last periodHours. */
export interface PlayerExperience {
    username: string;
    periodHours: number;
    totalExperience: number;
    skillTotals: Record<string, { experience: number; level: number }>;
    timeline: { timestamp: string; totalExperience: number }[];
}

/** A clan's place in one Clan Cup objective: by score, or by time in ms. */
export interface ClanCupStanding {
    objective: string;
    rank: number;
    score?: number;
    bestTime?: { time: number; achievedAt: string };
}
