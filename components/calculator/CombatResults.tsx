import {
  formatAmount,
  formatGold,
  formatNumber,
} from "@/utils/calculator/format";
import { getItem } from "@/utils/gamedata/items";
import { Card, Row } from "./CalculationResults";
import { EnemyIcon, type EnemyRow } from "./EnemiesTable";
import { STYLE_NAMES } from "./GearPicker";

export default function CombatResults({ row }: { row: EnemyRow }) {
  const { enemy, result } = row;
  return (
    <>
      <div className="flex items-center gap-4 mb-6">
        <EnemyIcon enemy={enemy} size={56} />
        <div>
          <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300">
            {enemy.name}
          </h2>
          <p className="text-sm text-gray-400">
            {formatNumber(enemy.health)} health,{" "}
            {enemy.weakness
              ? `weak to ${STYLE_NAMES[enemy.weakness]}`
              : "no weakness"}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <Card title="Your Attack">
          <div className="space-y-3">
            <Row label="Hit">
              {result.minHit}-{result.maxHit}
            </Row>
            <Row label="Hit Chance">{(result.hitChance * 100).toFixed(1)}%</Row>
            <Row label="Attack Speed">
              {(result.attackInterval / 1000).toFixed(2)}s
            </Row>
          </div>
        </Card>
        <Card title="Per Hour">
          <div className="space-y-3">
            <Row label="Kills">{result.killsPerHour.toFixed(1)}</Row>
            <Row label="Combat XP">{formatNumber(result.xpPerHour)}</Row>
            <Row label="Health XP">{formatNumber(result.healthXpPerHour)}</Row>
            {result.exterminatingXpPerHour > 0 && (
              <Row label="Exterminating XP">
                {formatNumber(result.exterminatingXpPerHour)}
              </Row>
            )}
            <Row label="Gold">{formatGold(result.goldPerHour)}</Row>
          </div>
        </Card>
        <Card title="Enemy Attack">
          <div className="space-y-3">
            <Row label="Highest Hit">{result.enemyMaxHit}</Row>
            <Row label="Chance to Hit You">
              {(result.enemyHitChance * 100).toFixed(1)}%
            </Row>
            <Row label="Damage Taken per Hour">
              {formatNumber(result.damageTakenPerHour)}
            </Row>
          </div>
          {result.deadly && (
            <p className="mt-3 text-xs text-red-400">
              One hit can take the health you have left before you eat at 75%.
            </p>
          )}
        </Card>
        <Card title="Loot per Hour (average)">
          <div className="space-y-3">
            {result.lootPerHour.map(({ id, amount, value }) => (
              <Row key={id} label={getItem(id)?.name ?? `Item ${id}`}>
                {formatAmount(amount)}
                <span className="block text-xs font-normal text-gray-500">
                  {formatGold(value)} gold
                </span>
              </Row>
            ))}
            {enemy.keyItem !== undefined && (
              <Row label={`${getItem(enemy.keyItem)?.name} (used up)`}>
                -{formatAmount(result.killsPerHour)}
              </Row>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
