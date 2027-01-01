import { TbCheck, TbLock, TbPlus } from "react-icons/tb";
import Bar from "@/components/ui/Bar";
import Pic from "@/components/ui/Pic";
import { getItemImage } from "@/utils/equipmentHelper";
import { formatNumber } from "@/utils/format";
import { getUpgradeTier } from "@/utils/player/prestige";
import { getImagePath } from "@/utils/upgrades/formatters/upgradeImageFormatter";
import { formatUpgradeName } from "@/utils/upgrades/formatters/upgradeNameFormatter";
import {
  getPlanCost,
  type PickedUpgrades,
  type PlanStep,
  type UpgradePlan,
} from "@/utils/upgrades/planner";

interface OfferProps {
  plan: UpgradePlan;
  /** What the player has. */
  gold: number;
  picked: PickedUpgrades;
  onPick: (key: string, step: PlanStep) => void;
}

/** An upgrade that needs only gold: its tier and what the next ones cost. */
export function GoldUpgradeRow(props: OfferProps) {
  const { key, owned, max, effect, now } = props.plan;
  const name = formatUpgradeName(key);
  const left = max - owned;

  return (
    <li data-tier={getUpgradeTier(owned, max)} className="ic-planrow">
      <Pic src={getImagePath(key)} size={40} />
      <div className="min-w-0">
        <p className="ic-strong">{name}</p>
        <p className="ic-small ic-soft">
          {effect}
          {now && <span className="ic-muted">, now {now}</span>}
        </p>
        <MissingLevels levels={props.plan.missingLevels} />
      </div>
      <div className="ic-plantier">
        <p className={`ic-small ic-strong ${owned > 0 ? "ic-t" : "ic-muted"}`}>
          {max === 1 ? "Not bought yet" : `${owned} of ${max}`}
        </p>
        {max > 1 && (
          <Bar value={(owned / max) * 100} label={`${name}: ${owned} of ${max}`} />
        )}
      </div>
      <div className="ic-planbuy">
        <PriceButton {...props} step="next" label={max === 1 ? "Unlock" : "Next tier"} />
        {left > 1 && (
          <PriceButton {...props} step="max" label={`All ${left} tiers`} />
        )}
      </div>
    </li>
  );
}

/** An upgrade with an item that other players sell. */
export function MarketUpgradeCard(props: OfferProps) {
  const { key, effect, items, nextCost, missingLevels } = props.plan;
  return (
    <li className="ic-planitem">
      <div className="flex items-start gap-3">
        <Pic src={getImagePath(key)} size={40} />
        <div className="min-w-0">
          <p className="ic-strong leading-5">{formatUpgradeName(key)}</p>
          <p className="ic-small ic-soft">{effect}</p>
          <MissingLevels levels={missingLevels} />
        </div>
      </div>
      <div className="ic-planneeds">
        {items.map(({ item, price }) => (
          <p key={item.id} className="ic-small flex items-center gap-2">
            <Pic src={getItemImage(item)} size={24} />
            <span>{item.name}</span>
            <span className="ic-muted ml-auto">{formatNumber(price ?? 0)}</span>
          </p>
        ))}
        {nextCost > 0 && (
          <p className="ic-small flex items-center gap-2">
            <Pic src="/gameimages/gold.png" size={24} />
            <span>Gold</span>
            <span className="ic-muted ml-auto">{formatNumber(nextCost)}</span>
          </p>
        )}
      </div>
      <PriceButton {...props} step="next" label="Unlock" />
    </li>
  );
}

function MissingLevels({ levels }: { levels: string[] }) {
  if (levels.length === 0) return null;
  return (
    <p className="ic-small ic-loss flex items-center gap-1">
      <TbLock size={14} className="flex-none" />
      Needs {levels.join(" and ")}
    </p>
  );
}

interface PriceButtonProps extends OfferProps {
  step: PlanStep;
  label: string;
}

/** The price, which adds the upgrade to the plan or takes it out. */
function PriceButton({ plan, gold, picked, onPick, step, label }: PriceButtonProps) {
  const cost = getPlanCost(plan, step);
  const isPicked = picked[plan.key] === step;
  const canAfford = gold >= cost;
  return (
    <button
      type="button"
      aria-pressed={isPicked}
      aria-label={`${formatUpgradeName(plan.key)}, ${label.toLowerCase()}: ${formatNumber(cost)} gold`}
      className="ic-price"
      onClick={() => onPick(plan.key, step)}
    >
      <span className="min-w-0">
        <span className="ic-cap ic-muted block">{label}</span>
        <span
          className={`ic-strong block leading-5 ${canAfford && !isPicked ? "ic-gain" : ""}`}
        >
          {formatNumber(cost)}
        </span>
      </span>
      {isPicked ? <TbCheck size={18} /> : <TbPlus size={18} />}
    </button>
  );
}
