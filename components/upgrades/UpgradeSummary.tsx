import { TbX } from "react-icons/tb";
import Bar from "@/components/ui/Bar";
import Field from "@/components/ui/Field";
import Pic from "@/components/ui/Pic";
import type { MoneyMaker } from "@/utils/calculator/moneyMakers";
import { formatNumber, pluralize } from "@/utils/format";
import { getImagePath } from "@/utils/upgrades/formatters/upgradeImageFormatter";
import { formatUpgradeName } from "@/utils/upgrades/formatters/upgradeNameFormatter";
import {
  canBuy,
  formatHours,
  getPlanCost,
  isFinished,
  type PickedUpgrades,
  type PlanStep,
  type UpgradePlan,
} from "@/utils/upgrades/planner";

const MAX_GOLD_DIGITS = 13;

interface UpgradeSummaryProps {
  username: string;
  plans: UpgradePlan[];
  picked: PickedUpgrades;
  /** What the player has; the game does not say. */
  gold: number;
  onGoldChange: (gold: number) => void;
  onRemove: (key: string) => void;
  bestTask?: MoneyMaker;
}

/** How far the character is, and what the picked upgrades cost together. */
export default function UpgradeSummary({
  username,
  plans,
  picked,
  gold,
  onGoldChange,
  onRemove,
  bestTask,
}: UpgradeSummaryProps) {
  const finished = plans.filter(isFinished).length;
  const spent = plans.reduce((sum, plan) => sum + plan.spent, 0);
  const left = plans.reduce((sum, plan) => sum + plan.maxCost, 0);
  // Something picked earlier can be bought by now
  const chosen = plans.filter(
    (plan) => picked[plan.key] && !isFinished(plan) && canBuy(plan)
  );
  const total = chosen.reduce(
    (sum, plan) => sum + getPlanCost(plan, picked[plan.key]),
    0
  );
  const missing = Math.max(0, total - gold);

  return (
    <section className="ic-panel ic-goal">
      <div className="ic-goal-sum">
        <h2 className="ic-h2">All upgrades</h2>
        <p className="ic-figure mt-4">
          {finished} of {plans.length}
        </p>
        <p className="ic-small ic-soft">finished by {username}</p>
        <Bar
          className="mt-5"
          value={(spent / (spent + left)) * 100}
          label={`${formatNumber(spent)} of ${formatNumber(spent + left)} gold spent`}
        />
        <dl className="ic-small mt-4">
          <GoldFact label="Gold spent" gold={spent} />
          <GoldFact label="Gold left, without items" gold={left} />
        </dl>
      </div>

      <div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="ic-h2">Your plan</h2>
            <p className="ic-small ic-soft mt-1">
              {chosen.length > 0
                ? `${chosen.length} ${pluralize(chosen.length, "upgrade")} picked`
                : "Pick a price below to add it here."}
            </p>
          </div>
          <div className="w-[210px]">
            <Field
              id="planGold"
              label="Gold you have"
              inputMode="numeric"
              placeholder="0"
              value={gold ? formatNumber(gold) : ""}
              onChange={(text) =>
                onGoldChange(
                  Number(text.replace(/\D/g, "").slice(0, MAX_GOLD_DIGITS))
                )
              }
            />
          </div>
        </div>
        {chosen.length > 0 && (
          <>
            <ul aria-label="Picked upgrades" className="mt-3">
              {chosen.map((plan) => (
                <PickedRow
                  key={plan.key}
                  plan={plan}
                  step={picked[plan.key]}
                  onRemove={() => onRemove(plan.key)}
                />
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-x-10 gap-y-3 border-t border-line pt-4">
              <Figure label="gold in total">{formatNumber(total)}</Figure>
              {missing === 0 ? (
                <Figure label="for everything in the plan" isGood>
                  You have enough
                </Figure>
              ) : (
                <>
                  <Figure label="still to earn">{formatNumber(missing)}</Figure>
                  {bestTask && (
                    <Figure
                      label={`${bestTask.name}, ${formatNumber(bestTask.goldPerHour)} gold per hour`}
                      isGood
                    >
                      About {formatHours(missing / bestTask.goldPerHour)}
                    </Figure>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function GoldFact({ label, gold }: { label: string; gold: number }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1">
      <dt className="ic-muted">{label}</dt>
      <dd className="ic-strong">{formatNumber(gold)}</dd>
    </div>
  );
}

interface FigureProps {
  label: string;
  isGood?: boolean;
  children: React.ReactNode;
}

function Figure({ label, isGood = false, children }: FigureProps) {
  return (
    <div>
      <p className={`ic-figure-sm ${isGood ? "ic-gain" : ""}`}>{children}</p>
      <p className="ic-small ic-soft">{label}</p>
    </div>
  );
}

interface PickedRowProps {
  plan: UpgradePlan;
  step: PlanStep;
  onRemove: () => void;
}

function PickedRow({ plan, step, onRemove }: PickedRowProps) {
  const { key, owned, max, items, nextCost } = plan;
  const name = formatUpgradeName(key);

  const getDetail = () => {
    if (items.length > 0) {
      const names = items.map(({ item }) => item.name).join(" and ");
      return nextCost > 0 ? `${names} and gold` : names;
    }
    if (max === 1) return "Unlock";
    return `Tier ${owned} to ${step === "max" ? max : owned + 1}`;
  };

  return (
    <li className="ic-line">
      <Pic src={getImagePath(key)} size={32} />
      <span className="min-w-0">
        <span className="ic-strong block leading-5">{name}</span>
        <span className="ic-small ic-muted">{getDetail()}</span>
      </span>
      <span className="ic-strong ml-auto whitespace-nowrap">
        {formatNumber(getPlanCost(plan, step))}
      </span>
      <button
        type="button"
        aria-label={`Remove ${name} from the plan`}
        className="ic-planremove"
        onClick={onRemove}
      >
        <TbX size={18} />
      </button>
    </li>
  );
}
