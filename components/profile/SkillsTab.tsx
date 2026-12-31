"use client";

import { useState } from "react";
import Legend from "@/components/ui/Legend";
import Segmented from "@/components/ui/Segmented";
import type { SkillStats } from "@/utils/player/playerStats";
import type { Tier } from "@/utils/player/prestige";
import SkillCard from "./SkillCard";

type Order = "xp" | "rank" | "game";

const ORDERS: { value: Order; label: string }[] = [
  { value: "xp", label: "Most XP" },
  { value: "rank", label: "Best rank" },
  { value: "game", label: "In-game order" },
];

const LEGEND: { tier: Tier; text: string }[] = [
  { tier: "green", text: "Level 90" },
  { tier: "blue", text: "100" },
  { tier: "purple", text: "110" },
  { tier: "orange", text: "120" },
  { tier: "red", text: "500M XP" },
];

const byRank = (a: SkillStats, b: SkillStats) =>
  (a.rank ?? Infinity) - (b.rank ?? Infinity) || b.xp - a.xp;

/** Skills capped at the same XP are told apart by who got there first. */
const byXp = (a: SkillStats, b: SkillStats) => b.xp - a.xp || byRank(a, b);

const sortSkills = (skills: SkillStats[], order: Order): SkillStats[] =>
  order === "game" ? skills : skills.toSorted(order === "xp" ? byXp : byRank);

export default function SkillsTab({ skills }: { skills: SkillStats[] }) {
  const [order, setOrder] = useState<Order>("xp");

  return (
    <section>
      <div className="ic-sec">
        <h2 className="ic-h2">Skills</h2>
        <Legend label="Colours" steps={LEGEND} />
        <Segmented
          label="Order"
          options={ORDERS}
          value={order}
          onChange={setOrder}
          className="ml-auto"
        />
      </div>
      <ul className="ic-pgrid">
        {sortSkills(skills, order).map((skill, index) => (
          <SkillCard key={skill.name} skill={skill} index={index} />
        ))}
      </ul>
    </section>
  );
}
