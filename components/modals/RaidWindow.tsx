"use client";

import Pic from "@/components/ui/Pic";
import { getRaid, type RaidData } from "@/utils/bosses/bossData";
import { capitalize } from "@/utils/format";
import type { Tier } from "@/utils/player/prestige";
import DropList from "./DropList";
import {
  EncyclopediaWindow,
  RequirementsSection,
  Section,
} from "./EncyclopediaWindow";

const SKILL_SIZE = 32;

const DIFFICULTY_TIERS: Record<string, Tier> = {
  Low: "green",
  Medium: "blue",
  High: "orange",
  Extreme: "red",
};

interface RaidWindowProps {
  name: string;
  onClose: () => void;
}

export function RaidWindow({ name, onClose }: RaidWindowProps) {
  const raid = getRaid(name);

  return (
    <EncyclopediaWindow
      subtitle="Raid"
      name={name}
      data={raid}
      onClose={onClose}
    >
      {raid && (
        <>
          <p className="ic-soft max-w-[72ch]">{raid.description}</p>
          <div className="ic-two">
            <div className="ic-stack">
              <RecommendedSkills skills={raid.skills.recommended} />
              <RequirementsSection
                title="Kills needed to enter"
                requirements={raid.requirements}
              />
              <DefenseMechanics mechanics={raid.mechanics} />
              <SurvivalMechanics mechanics={raid.survivalMechanics} />
              <WaveStructure waves={raid.waveStructure} />
            </div>
            <DropList source={raid.name} drops={raid.drops} />
          </div>
        </>
      )}
    </EncyclopediaWindow>
  );
}

interface FactRow {
  label: string;
  value?: string;
}

function FactTable({ rows }: { rows: FactRow[] }) {
  return (
    <table className="ic-stats">
      <tbody>
        {rows.map(
          ({ label, value }) =>
            value && (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td className="!text-base">{value}</td>
              </tr>
            )
        )}
      </tbody>
    </table>
  );
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag} className="ic-tag">
          {tag}
        </li>
      ))}
    </ul>
  );
}

function DefenseMechanics({ mechanics }: Pick<RaidData, "mechanics">) {
  // Other raids describe their mechanics with different fields
  if (!mechanics?.citadelHealth) return null;

  const features = [
    mechanics.resourceManagement && "Resource management",
    mechanics.defenseUpgrades && "Defense upgrades",
  ].filter((feature) => typeof feature === "string");

  return (
    <Section title="How it works">
      <FactTable
        rows={[
          { label: "Waves", value: mechanics.waves },
          { label: "Citadel health", value: mechanics.citadelHealth },
          { label: "Enemies", value: mechanics.enemyTypes?.join(", ") },
          { label: "Features", value: features.join(", ") },
        ]}
      />
    </Section>
  );
}

function SurvivalMechanics({
  mechanics,
}: {
  mechanics: RaidData["survivalMechanics"];
}) {
  if (!mechanics) return null;

  return (
    <Section title="How it works">
      <FactTable
        rows={[
          { label: "Waves", value: mechanics.waves },
          { label: "Lasts", value: mechanics.survivalTime },
        ]}
      />
      <h4 className="ic-label mb-2 mt-3">Blood moon effects</h4>
      <Tags tags={mechanics.bloodMoonEffects} />
    </Section>
  );
}

function WaveStructure({ waves }: { waves: RaidData["waveStructure"] }) {
  if (!waves) return null;

  return (
    <Section title="Waves">
      <ul className="ic-stack !gap-4">
        {waves.map(({ waveRange, difficulty, enemyTypes }) => (
          <li key={waveRange}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h4 className="ic-strong">Waves {waveRange}</h4>
              <span
                data-tier={DIFFICULTY_TIERS[difficulty]}
                className="ic-badge ic-badge-sm"
              >
                {difficulty}
              </span>
            </div>
            <Tags tags={enemyTypes} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function RecommendedSkills({ skills }: { skills: Record<string, number> }) {
  return (
    <Section title="Recommended levels">
      <ul className="ic-levels">
        {Object.entries(skills).map(([skill, level]) => (
          <li key={skill} title={capitalize(skill)}>
            <Pic
              src={`/skills/${skill}.png`}
              alt={capitalize(skill)}
              size={SKILL_SIZE}
            />
            {level}
          </li>
        ))}
      </ul>
    </Section>
  );
}
