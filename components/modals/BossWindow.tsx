"use client";

import Image from "next/image";
import {
  FaBolt,
  FaClock,
  FaCrosshairs,
  FaExclamationTriangle,
  FaHeart,
  FaKey,
  FaSkull,
  FaStar,
  FaTrophy,
} from "react-icons/fa";
import {
  getBoss,
  type BossData,
  type CombatStyle,
} from "@/utils/bosses/bossData";
import { DropsSection } from "./DropsSection";
import {
  EncyclopediaWindow,
  InfoRow,
  RequirementsSection,
  Section,
} from "./EncyclopediaWindow";

const STYLES: { style: CombatStyle; label: string; icon: string }[] = [
  { style: "melee", label: "Melee", icon: "attack" },
  { style: "archery", label: "Archery", icon: "archery" },
  { style: "magic", label: "Magic", icon: "magic" },
];

const BONUSES = ["Strength", "Accuracy", "Defence"] as const;

interface BossWindowProps {
  name: string;
  subtitle: string;
  onClose: () => void;
}

export function BossWindow({ name, subtitle, onClose }: BossWindowProps) {
  const boss = getBoss(name);

  return (
    <EncyclopediaWindow
      icon={FaSkull}
      subtitle={subtitle}
      name={name}
      data={boss}
      onClose={onClose}
    >
      {boss && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <BossStatistics boss={boss} />
            <CombatLevels boss={boss} />
            <CombatBonuses boss={boss} />
            <RequirementsSection
              title="Clan Requirements"
              requirements={boss.requirements}
            />
          </div>
          <div>
            <DropsSection source={boss.name} drops={boss.drops} />
          </div>
        </div>
      )}
    </EncyclopediaWindow>
  );
}

function BossStatistics({ boss }: { boss: BossData }) {
  return (
    <Section icon={FaStar} title="Boss Statistics">
      <div className="space-y-3">
        <InfoRow
          icon={FaHeart}
          iconColor="text-red-400"
          label="Health"
          value={boss.health}
        />
        {boss.keyRequired && (
          <InfoRow
            icon={FaKey}
            iconColor="text-purple-400"
            label="Key Required"
            value={boss.keyRequired}
          />
        )}
        <InfoRow
          icon={FaClock}
          iconColor="text-purple-400"
          label="Attack Interval"
          value={`${boss.attackInterval}ms`}
        />
        <InfoRow
          icon={FaCrosshairs}
          iconColor="text-orange-400"
          label="Attack Style"
          value={boss.attackStyle}
        />
        <InfoRow
          icon={FaExclamationTriangle}
          iconColor="text-red-400"
          label="Weakness"
          value={boss.weakness}
        />
        <InfoRow
          icon={FaBolt}
          iconColor="text-purple-400"
          label="Max Hit"
          value={boss.maxHit}
        />
      </div>
    </Section>
  );
}

function CombatLevels({ boss }: { boss: BossData }) {
  return (
    <Section icon={FaTrophy} title="Combat Levels">
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(boss.combatLevels).map(([skill, level]) => (
          <div
            key={skill}
            className="flex items-center gap-2 p-2 bg-slate-700/40 rounded-lg border border-slate-600/30"
          >
            <Image
              src={`/skills/${skill}.png`}
              alt={skill}
              width={24}
              height={24}
              className="w-6 h-6 flex-shrink-0"
            />
            <div className="flex-1">
              <StatValue label={skill} value={level} />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function CombatBonuses({ boss }: { boss: BossData }) {
  return (
    <Section icon={FaBolt} title="Combat Bonuses">
      <div className="space-y-4">
        {STYLES.map(({ style, label, icon }) => (
          <div key={style}>
            <h4 className="text-sm font-semibold text-teal-400 mb-2 flex items-center gap-2">
              <Image
                src={`/skills/${icon}.png`}
                alt={label}
                width={16}
                height={16}
                className="w-4 h-4"
              />
              {label}
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {BONUSES.map((bonus) => (
                <div
                  key={bonus}
                  className="p-2 bg-slate-700/40 rounded-lg border border-slate-600/30"
                >
                  <StatValue label={bonus} value={boss.bonuses[`${style}${bonus}`]} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function StatValue({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <span className="text-xs text-slate-400 uppercase tracking-wide block">
        {label}
      </span>
      <span className="text-sm font-bold text-teal-400">{value}</span>
    </div>
  );
}
