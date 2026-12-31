import {
  formatAmount,
  formatGold,
  formatNumber,
} from "@/utils/calculator/format";
import { getItem } from "@/utils/gamedata/items";
import { EnemyIcon, type EnemyRow } from "./EnemiesTable";
import { STYLE_NAMES } from "./GearPicker";
import { ResultGroup, ResultRow } from "./Results";

const PICTURE_SIZE = 56;

/** Everything about fighting the chosen enemy. */
export default function CombatResults({ row }: { row: EnemyRow }) {
  const { enemy, result } = row;
  return (
    <section className="ic-panel ic-stack">
      <div className="flex items-center gap-4">
        <EnemyIcon enemy={enemy} size={PICTURE_SIZE} />
        <div>
          <h2 className="ic-h2">{enemy.name}</h2>
          <p className="ic-small ic-soft">
            {formatNumber(enemy.health)} health,{" "}
            {enemy.weakness
              ? `weak to ${STYLE_NAMES[enemy.weakness]}`
              : "no weakness"}
          </p>
        </div>
      </div>

      <ResultGroup title="Per hour">
        <ResultRow label="Kills" values={[result.killsPerHour.toFixed(1)]} />
        <ResultRow label="Combat XP" values={[formatNumber(result.xpPerHour)]} />
        <ResultRow
          label="Health XP"
          values={[formatNumber(result.healthXpPerHour)]}
        />
        {result.exterminatingXpPerHour > 0 && (
          <ResultRow
            label="Exterminating XP"
            values={[formatNumber(result.exterminatingXpPerHour)]}
          />
        )}
        <ResultRow label="Gold" values={[formatGold(result.goldPerHour)]} />
      </ResultGroup>

      <ResultGroup title="Your attack">
        <ResultRow label="Hit" values={[`${result.minHit}-${result.maxHit}`]} />
        <ResultRow
          label="Hit chance"
          values={[`${(result.hitChance * 100).toFixed(1)}%`]}
        />
        <ResultRow
          label="Attacks every"
          values={[`${(result.attackInterval / 1000).toFixed(2)} s`]}
        />
      </ResultGroup>

      <ResultGroup
        title="Enemy attack"
        note={
          result.deadly && (
            <span className="ic-loss">
              One hit can take the health you have left before you eat at 75%.
            </span>
          )
        }
      >
        <ResultRow label="Highest hit" values={[result.enemyMaxHit]} />
        <ResultRow
          label="Chance to hit you"
          values={[`${(result.enemyHitChance * 100).toFixed(1)}%`]}
        />
        <ResultRow
          label="Damage taken per hour"
          values={[formatNumber(result.damageTakenPerHour)]}
        />
      </ResultGroup>

      <ResultGroup title="Average loot per hour" columns={["Amount", "Gold"]}>
        {result.lootPerHour.map(({ id, amount, value }) => (
          <ResultRow
            key={id}
            label={getItem(id)?.name ?? `Item ${id}`}
            values={[formatAmount(amount), formatGold(value)]}
          />
        ))}
        {enemy.keyItem !== undefined && (
          <ResultRow
            label={`${getItem(enemy.keyItem)?.name}, used up`}
            values={[`-${formatAmount(result.killsPerHour)}`, ""]}
          />
        )}
      </ResultGroup>
    </section>
  );
}
