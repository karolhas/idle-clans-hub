import {
  formatAmount,
  formatGold,
  formatNumber,
  formatTime,
} from "@/utils/calculator/format";
import type { PetItemAmount, PetPlan } from "@/utils/calculator/petCalculator";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import type { PetTaskRow } from "./PetTasksTable";
import { ResultGroup, ResultRow } from "./Results";

function Items({ title, items }: { title: string; items: PetItemAmount[] }) {
  if (items.length === 0) return null;
  return (
    <ResultGroup title={title}>
      {items.map(({ name, amount }) => (
        <ResultRow key={name} label={name} values={[formatAmount(amount)]} />
      ))}
    </ResultGroup>
  );
}

interface PetResultsProps {
  row: PetTaskRow;
  plan: PetPlan;
  currentXp: number;
}

export default function PetResults({ row, plan, currentXp }: PetResultsProps) {
  return (
    <section className="ic-panel ic-stack">
      <div>
        <h2 className="ic-h2">{row.task.name}</h2>
        <p className="ic-small ic-soft">
          {row.task.xp.toLocaleString("en-US")} XP every{" "}
          {formatTime(row.rates.secondsPerTask)}
        </p>
      </div>

      {plan.tasks === 0 ? (
        <p className="ic-soft">Your pet has already reached this goal.</p>
      ) : (
        <>
          <ResultGroup title="To reach your goal">
            <ResultRow label="Time" values={[formatTime(plan.seconds)]} />
            <ResultRow label="Tasks" values={[formatNumber(plan.tasks)]} />
            <ResultRow
              label="XP (you get the same)"
              values={[formatNumber(plan.xp)]}
            />
            <ResultRow
              label="Pet level after"
              values={[getLevel(currentXp + plan.xp)]}
            />
            <ResultRow label="Gold" values={[formatGold(plan.gold)]} />
          </ResultGroup>
          <Items title="Items you need" items={plan.materials} />
          <Items title="Items you get, on average" items={plan.loot} />
        </>
      )}
    </section>
  );
}
