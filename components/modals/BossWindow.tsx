"use client";

import {
  TbBolt,
  TbClock,
  TbHeart,
  TbKey,
  TbSwords,
  TbTargetArrow,
} from "react-icons/tb";
import Fact from "@/components/ui/Fact";
import Pic from "@/components/ui/Pic";
import {
  getBoss,
  type BossData,
  type CombatStyle,
} from "@/utils/bosses/bossData";
import { capitalize, formatNumber } from "@/utils/format";
import DropList from "./DropList";
import {
  EncyclopediaWindow,
  RequirementsSection,
  Section,
} from "./EncyclopediaWindow";

const ICON_SIZE = 20;
const SKILL_SIZE = 32;

const STYLES: { style: CombatStyle; label: string; color: string }[] = [
  { style: "melee", label: "Melee", color: "text-melee" },
  { style: "archery", label: "Ranged", color: "text-ranged" },
  { style: "magic", label: "Magic", color: "text-magic" },
];

const BONUSES = [
  { bonus: "Strength", label: "Strength bonus" },
  { bonus: "Accuracy", label: "Accuracy" },
  { bonus: "Defence", label: "Defence" },
] as const;

interface BossWindowProps {
  name: string;
  subtitle: string;
  onClose: () => void;
}

export function BossWindow({ name, subtitle, onClose }: BossWindowProps) {
  const boss = getBoss(name);

  return (
    <EncyclopediaWindow
      subtitle={subtitle}
      name={name}
      data={boss}
      onClose={onClose}
    >
      {boss && (
        <>
          <BossFacts boss={boss} />
          <div className="ic-two">
            <div className="ic-stack">
              <CombatLevels boss={boss} />
              <CombatBonuses boss={boss} />
              <RequirementsSection
                title="Boss kills the clan needs"
                requirements={boss.requirements}
              />
            </div>
            <DropList source={boss.name} drops={boss.drops} />
          </div>
        </>
      )}
    </EncyclopediaWindow>
  );
}

function BossFacts({ boss }: { boss: BossData }) {
  const { health, weakness, attackStyle, maxHit, attackInterval } = boss;

  return (
    <dl className="ic-winfacts">
      <Fact icon={<TbHeart size={ICON_SIZE} />} name="Health">
        {formatNumber(health)}
      </Fact>
      <Fact icon={<TbTargetArrow size={ICON_SIZE} />} name="Weak to">
        {weakness}
      </Fact>
      <Fact icon={<TbSwords size={ICON_SIZE} />} name="Attacks with">
        {attackStyle}
      </Fact>
      <Fact icon={<TbBolt size={ICON_SIZE} />} name="Max hit">
        {maxHit}
      </Fact>
      <Fact icon={<TbClock size={ICON_SIZE} />} name="Attacks every">
        {attackInterval / 1000} s
      </Fact>
      {boss.keyRequired && (
        <Fact icon={<TbKey size={ICON_SIZE} />} name="Key">
          {boss.keyRequired}
        </Fact>
      )}
    </dl>
  );
}

function CombatLevels({ boss }: { boss: BossData }) {
  return (
    <Section title="Combat levels">
      <ul className="ic-levels">
        {Object.entries(boss.combatLevels).map(([skill, level]) => (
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

function CombatBonuses({ boss }: { boss: BossData }) {
  return (
    <Section title="Combat bonuses">
      <table className="ic-stats">
        <thead>
          <tr>
            <th scope="col">
              <span className="ic-vh">Bonus</span>
            </th>
            {STYLES.map(({ style, label, color }) => (
              <th key={style} scope="col" className={color}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {BONUSES.map(({ bonus, label }) => (
            <tr key={bonus}>
              <th scope="row">{label}</th>
              {STYLES.map(({ style }) => (
                <td key={style}>{boss.bonuses[`${style}${bonus}`]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}
