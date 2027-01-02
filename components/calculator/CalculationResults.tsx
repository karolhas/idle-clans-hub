"use client";

import EmptyState from "@/components/ui/EmptyState";
import Panel from "@/components/ui/Panel";
import { calculateResults } from "@/utils/calculator/calculate";
import {
  formatAmount,
  formatNumber,
  formatTime,
} from "@/utils/calculator/format";
import { useCalculator } from "./CalculatorContext";
import { Figure, Figures, ResultGroup, ResultRow } from "./Results";

// Materials are counted from fractions, which can end just above a whole number
const ROUNDING_ERROR = 1e-6;

const formatBoost = (percent: number) => `+${percent.toFixed(1)}%`;

export default function CalculationResults() {
  const { state } = useCalculator();
  const result = calculateResults(state);

  if (!result) {
    return (
      <EmptyState picture="choice" title="Pick a task from the table.">
        The time, loot and materials it takes to reach your goal will show here.
      </EmptyState>
    );
  }

  const { item, instant, sellsForGold, dailyBoost } = result;
  const isRitual = item.category === "Rituals";
  const noTimer = isRitual ? "Fight" : "Instant";

  return (
    <Panel title={item.name}>
      <Figures>
        <Figure
          label="Time to your goal"
          note={
            dailyBoost &&
            !instant &&
            `${formatTime(result.totalSecondsWithoutDaily)} without the daily boost`
          }
        >
          {instant ? noTimer : formatTime(result.totalSeconds)}
        </Figure>
        <Figure label="Tasks">{formatNumber(result.actions)}</Figure>
        {result.totalItems !== null && (
          <Figure label="Items you get">
            {formatNumber(result.totalItems)}
          </Figure>
        )}
        {sellsForGold && (
          <Figure label="Gold">{formatNumber(result.totalGold)}</Figure>
        )}
      </Figures>

      <div className="ic-two ic-divided">
        <ResultGroup
          title="One task"
          columns={["Base", "Boost", "Yours"]}
          note={
            <>
              {isRitual &&
                "A ritual is a fight, so its time depends on your combat gear. XP counts only when you win. "}
              {dailyBoost &&
                `${result.xpPerActionBoosted.toFixed(2)} XP while the daily boost runs. `}
              {result.successChance !== null &&
                `Success chance from your levels: ${result.successChance.toFixed(1)}%.`}
            </>
          }
        >
          <ResultRow
            label="XP"
            values={[
              item.exp,
              formatBoost(result.xpBoost),
              result.xpPerAction.toFixed(2),
            ]}
          />
          <ResultRow
            label="Time"
            values={
              instant
                ? [noTimer, "None", noTimer]
                : [
                    `${item.seconds} s`,
                    `${formatBoost(result.speedBoost)} speed`,
                    `${result.secondsPerAction.toFixed(2)} s`,
                  ]
            }
          />
          {sellsForGold && (
            <ResultRow
              label="Gold"
              values={[
                formatNumber(item.goldValue),
                formatBoost(result.goldBoost),
                result.goldPerAction.toFixed(1),
              ]}
            />
          )}
        </ResultGroup>

        {!instant && (
          <ResultGroup title="Per hour">
            <ResultRow
              label={dailyBoost ? "XP without the daily boost" : "XP"}
              values={[formatNumber(result.xpPerHour)]}
            />
            {dailyBoost && (
              <>
                <ResultRow
                  label="XP while it runs"
                  values={[formatNumber(result.xpPerHourBoosted)]}
                />
                <ResultRow
                  label="XP, average of 24 hours"
                  values={[formatNumber(result.xpPerHourAverage)]}
                />
              </>
            )}
            <ResultRow
              label="Tasks"
              values={[formatNumber(result.actionsPerHour)]}
            />
            {result.itemsPerHour !== null && (
              <ResultRow
                label="Items"
                values={[formatNumber(result.itemsPerHour)]}
              />
            )}
            {sellsForGold && (
              <ResultRow
                label="Gold"
                values={[formatNumber(result.goldPerHour)]}
              />
            )}
          </ResultGroup>
        )}

        {result.materials.length > 0 && (
          <ResultGroup title="Materials you need">
            {result.materials.map(({ label, total }) => (
              <ResultRow
                key={label}
                label={label}
                values={[formatNumber(Math.ceil(total - ROUNDING_ERROR))]}
              />
            ))}
          </ResultGroup>
        )}

        {result.extras.length > 0 && (
          <ResultGroup
            title="Extra gains and savings"
            columns={["Per hour", "To your goal"]}
          >
            {result.extras.map(({ label, perHour, total }) => (
              <ResultRow
                key={label}
                label={label}
                values={[formatAmount(perHour ?? 0), formatAmount(total)]}
              />
            ))}
          </ResultGroup>
        )}
      </div>
    </Panel>
  );
}
