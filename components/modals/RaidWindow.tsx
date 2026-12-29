"use client";

import Image from "next/image";
import {
  FaClock,
  FaHeart,
  FaShieldAlt,
  FaSkull,
  FaStar,
  FaWaveSquare,
} from "react-icons/fa";
import { getRaid, type RaidData } from "@/utils/bosses/bossData";
import { DropsSection } from "./DropsSection";
import {
  EncyclopediaWindow,
  InfoRow,
  RequirementsSection,
  Section,
} from "./EncyclopediaWindow";

const DIFFICULTY_COLORS: Record<string, string> = {
  Low: "bg-green-900/20 text-green-300",
  Medium: "bg-yellow-900/20 text-yellow-300",
  High: "bg-orange-900/20 text-orange-300",
  Extreme: "bg-red-900/20 text-red-300",
};

interface RaidWindowProps {
  name: string;
  onClose: () => void;
}

export function RaidWindow({ name, onClose }: RaidWindowProps) {
  const raid = getRaid(name);

  return (
    <EncyclopediaWindow
      icon={FaShieldAlt}
      subtitle="Raid Encyclopedia"
      name={name}
      data={raid}
      onClose={onClose}
    >
      {raid && (
        <>
          <p className="wiki-section text-teal-200 leading-relaxed text-center">
            {raid.description}
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <RequirementsSection
                title="Access Requirements"
                requirements={raid.requirements}
              />
              <DefenseMechanics mechanics={raid.mechanics} />
              <SurvivalMechanics mechanics={raid.survivalMechanics} />
              <WaveStructure waves={raid.waveStructure} />
              <RecommendedSkills skills={raid.skills.recommended} />
            </div>
            <div>
              <DropsSection source={raid.name} drops={raid.drops} />
            </div>
          </div>
        </>
      )}
    </EncyclopediaWindow>
  );
}

function Tags({
  title,
  tags,
  color,
}: {
  title: string;
  tags: string[];
  color: string;
}) {
  return (
    <div className="pt-3 border-t border-teal-500/20">
      <h4 className="text-sm font-semibold text-teal-200 mb-2">{title}</h4>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span key={tag} className={`px-2 py-1 rounded text-xs ${color}`}>
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

function DefenseMechanics({ mechanics }: Pick<RaidData, "mechanics">) {
  // Other raids describe their mechanics with different fields
  if (!mechanics?.citadelHealth) return null;

  const features = [
    mechanics.resourceManagement && "Resource Management",
    mechanics.defenseUpgrades && "Defense Upgrades",
  ].filter((feature) => typeof feature === "string");

  return (
    <Section icon={FaShieldAlt} title="Defense Mechanics">
      <div className="space-y-3">
        <InfoRow
          icon={FaSkull}
          iconColor="text-teal-400"
          label="Waves"
          value={mechanics.waves}
        />
        <InfoRow
          icon={FaHeart}
          iconColor="text-red-400"
          label="Citadel Health"
          value={mechanics.citadelHealth}
        />
        <Tags
          title="Features"
          tags={features}
          color="bg-teal-900/20 text-teal-300"
        />
        <Tags
          title="Enemy Types"
          tags={mechanics.enemyTypes ?? []}
          color="bg-red-900/20 text-red-300"
        />
      </div>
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
    <Section icon={FaClock} title="Survival Mechanics">
      <div className="space-y-3">
        <InfoRow
          icon={FaSkull}
          iconColor="text-teal-400"
          label="Waves"
          value={mechanics.waves}
        />
        <InfoRow
          icon={FaClock}
          iconColor="text-orange-400"
          label="Survival Time"
          value={mechanics.survivalTime}
        />
        <Tags
          title="Blood Moon Effects"
          tags={mechanics.bloodMoonEffects}
          color="bg-red-900/20 text-red-300"
        />
      </div>
    </Section>
  );
}

function WaveStructure({ waves }: { waves: RaidData["waveStructure"] }) {
  if (!waves) return null;

  return (
    <Section icon={FaWaveSquare} title="Wave Structure">
      <div className="space-y-3">
        {waves.map((wave) => (
          <div key={wave.waveRange} className="wiki-wave">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-teal-200">
                Waves {wave.waveRange}
              </h4>
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${
                  DIFFICULTY_COLORS[wave.difficulty]
                }`}
              >
                {wave.difficulty}
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {wave.enemyTypes.map((enemy) => (
                <span
                  key={enemy}
                  className="px-2 py-1 bg-slate-700/50 rounded text-xs text-slate-300"
                >
                  {enemy}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function RecommendedSkills({ skills }: { skills: Record<string, number> }) {
  return (
    <Section icon={FaStar} title="Recommended Skills">
      <div className="bonus-grid">
        {Object.entries(skills).map(([skill, level]) => (
          <div key={skill} className="bonus-item">
            <Image
              src={`/skills/${skill}.png`}
              alt={skill}
              width={20}
              height={20}
              className="w-5 h-5"
            />
            <div className="bonus-label capitalize">{skill}</div>
            <div className="bonus-value">{level}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}
