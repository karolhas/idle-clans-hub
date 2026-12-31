import type { Clan, ClanExperience } from "@/types/clan.types";

export interface SkillGain {
  name: string;
  /** File name in /skills. */
  icon: string;
  xp: number;
}

export interface MemberActivity {
  memberName: string;
  displayName: string;
  /** False for players who gained XP for the clan but are not in it now. */
  isMember: boolean;
  xp: number;
  /** Part of the clan's XP, from 0 to 1. */
  share: number;
  /** Skills with the most XP gained first. */
  skills: SkillGain[];
}

const toSkillGain = (skill: string, xp: number): SkillGain => {
  // The API still uses the old name of Attack
  const name = skill === "Rigour" ? "Attack" : skill;
  return { name, icon: name.toLowerCase(), xp };
};

const byMostXp = (a: { xp: number }, b: { xp: number }) => b.xp - a.xp;

/** Clan's skills that gained XP, the biggest gain first. */
export const getSkillGains = (skills: Record<string, number>): SkillGain[] =>
  Object.entries(skills)
    .map(([skill, xp]) => toSkillGain(skill, xp))
    .filter(({ xp }) => xp > 0)
    .sort(byMostXp);

/** Every member with the XP they gained, most active first, idle ones last. */
export const getMemberActivity = (
  members: Clan[],
  experience: ClanExperience | null | undefined,
): MemberActivity[] => {
  const contributions = new Map(
    (experience?.playerContributions ?? []).map((entry) => [
      entry.username,
      entry,
    ]),
  );
  const totalXp = experience?.totalExperience ?? 0;

  const toActivity = (
    memberName: string,
    displayName: string,
    isMember: boolean,
  ): MemberActivity => {
    const contribution = contributions.get(memberName);
    const xp = contribution?.totalExperience ?? 0;
    return {
      memberName,
      displayName,
      isMember,
      xp,
      share: totalXp > 0 ? xp / totalXp : 0,
      skills: getSkillGains(
        Object.fromEntries(
          Object.entries(contribution?.skills ?? {}).map(
            ([skill, { experience: gained }]) => [skill, gained],
          ),
        ),
      ),
    };
  };

  const memberNames = new Set(members.map(({ memberName }) => memberName));
  return [
    ...members.map(({ memberName, memberDisplayName }) =>
      toActivity(memberName, memberDisplayName || memberName, true),
    ),
    ...[...contributions.keys()]
      .filter((name) => !memberNames.has(name))
      .map((name) => toActivity(name, name, false)),
  ].sort(byMostXp);
};
