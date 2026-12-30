import {
  formatAmount,
  formatGold,
  formatNumber,
  formatTime,
} from "@/utils/calculator/format";
import type { PetItemAmount, PetPlan } from "@/utils/calculator/petCalculator";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import { Card, Row } from "./CalculationResults";
import type { PetTaskRow } from "./PetTasksTable";

function ItemsCard({ title, items }: { title: string; items: PetItemAmount[] }) {
  if (items.length === 0) return null;
  return (
    <Card title={title}>
      <div className="space-y-3">
        {items.map(({ name, amount }) => (
          <Row key={name} label={name}>
            {formatAmount(amount)}
          </Row>
        ))}
      </div>
    </Card>
  );
}

interface PetResultsProps {
  row: PetTaskRow;
  plan: PetPlan;
  currentXp: number;
}

export default function PetResults({ row, plan, currentXp }: PetResultsProps) {
  return (
    <>
      <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 mb-1">
        {row.task.name}
      </h2>
      <p className="text-sm text-gray-400 mb-6">
        {row.task.xp.toLocaleString("en-US")} XP every{" "}
        {formatTime(row.rates.secondsPerTask)}
      </p>

      {plan.tasks === 0 ? (
        <p className="text-gray-300">Your pet has already reached this goal.</p>
      ) : (
        <div className="space-y-4">
          <Card title="To Reach Your Goal">
            <div className="space-y-3">
              <Row label="Time">{formatTime(plan.seconds)}</Row>
              <Row label="Tasks">{formatNumber(plan.tasks)}</Row>
              <Row label="XP (you get the same)">{formatNumber(plan.xp)}</Row>
              <Row label="Pet Level After">{getLevel(currentXp + plan.xp)}</Row>
              <Row label="Gold">{formatGold(plan.gold)}</Row>
            </div>
          </Card>
          <ItemsCard title="Items Needed" items={plan.materials} />
          <ItemsCard title="Items Received (average)" items={plan.loot} />
        </div>
      )}
    </>
  );
}
