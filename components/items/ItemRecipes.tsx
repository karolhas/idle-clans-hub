"use client";

import { useMemo } from "react";
import Panel from "@/components/ui/Panel";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import { createMarketPrice } from "@/utils/calculator/petCalculator";
import { formatTime } from "@/utils/calculator/format";
import { capitalize } from "@/utils/format";
import { getItem } from "@/utils/gamedata/items";
import {
  getRecipesMaking,
  getRecipesUsing,
  type Recipe,
} from "@/utils/gamedata/recipes";
import { formatGoldPrice } from "@/utils/items/priceChart";
import ItemIcon from "./ItemIcon";
import ItemLink from "./ItemLink";

type GetPrice = ((itemId: number) => number) | null;

const formatLevels = (recipe: Recipe): string =>
  Object.entries(recipe.levels)
    .map(([skill, level]) => `${capitalize(skill)} ${level}`)
    .join(", ");

export default function ItemRecipes({
  itemId,
  name,
}: {
  itemId: number;
  name: string;
}) {
  const { data: prices } = useLatestPricesQuery();
  // Null until prices load, so that the game's prices are not shown instead
  const getPrice = useMemo<GetPrice>(
    () => (prices?.length ? createMarketPrice(prices) : null),
    [prices]
  );

  const making = getRecipesMaking(itemId);
  const using = getRecipesUsing(itemId);

  return (
    <>
      {making.length > 0 && (
        <Panel title={`How to get ${name}`}>
          <div className="space-y-6">
            {making.map((recipe) => (
              <HowToMake key={recipe.name} recipe={recipe} getPrice={getPrice} />
            ))}
          </div>
        </Panel>
      )}
      {using.length > 0 && (
        <Panel title={`What ${name} is used for`}>
          <ul className="ic-itemgrid">
            {using.map((recipe) => (
              <UsedIn
                key={`${recipe.skill}-${recipe.name}`}
                recipe={recipe}
                itemId={itemId}
              />
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}

function HowToMake({ recipe, getPrice }: { recipe: Recipe; getPrice: GetPrice }) {
  const { costs, product, seconds, xp } = recipe;
  const amount = product?.[1] ?? 1;
  const total =
    getPrice && costs.reduce((sum, [id, used]) => sum + getPrice(id) * used, 0);

  const facts = [
    formatLevels(recipe),
    seconds > 0 && (seconds < 60 ? `${seconds}s` : formatTime(seconds)),
    xp > 0 && `${formatGoldPrice(xp)} XP`,
    amount > 1 && `Makes ${formatGoldPrice(amount)}`,
  ].filter(Boolean);

  return (
    <div>
      <p className="ic-soft">{facts.join(" · ")}</p>
      {costs.length > 0 && (
        <>
          <table className="ic-table ic-flush ic-dense mt-2">
            <thead>
              <tr>
                <th scope="col">Material</th>
                <th scope="col" className="r">
                  Amount
                </th>
                <th scope="col" className="r">
                  Cost
                </th>
              </tr>
            </thead>
            <tbody>
              {costs.map(([id, used]) => (
                <tr key={id}>
                  <td>
                    <ItemName itemId={id} />
                  </td>
                  <td className="r ic-soft">
                    {formatGoldPrice(used)}
                  </td>
                  <td className="r ic-soft">
                    <Cost value={getPrice && getPrice(id) * used} />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="ic-strong">
                <td colSpan={2}>
                  {amount > 1 ? "Materials for each item made" : "All materials"}
                </td>
                <td className="r">
                  <Cost value={total === null ? null : total / amount} />
                </td>
              </tr>
            </tfoot>
          </table>
          <p className="ic-small ic-muted mt-3 max-w-[80ch]">
            Costs use the average market price of the last 24 hours. Items nobody
            sold today use the highest buy offer or the game&apos;s price. Times
            and XP are without boosts.
          </p>
        </>
      )}
    </div>
  );
}

function Cost({ value }: { value: number | null }) {
  // Never shown as free: untradeable items have no price at all
  return <>{value ? formatGoldPrice(value) : "—"}</>;
}

function ItemName({ itemId }: { itemId: number }) {
  const item = getItem(itemId);
  if (!item) return <>Item {itemId}</>;
  return (
    <span className="inline-flex items-center gap-2">
      <ItemIcon item={item} className="w-6 h-6" />
      <ItemLink itemId={itemId}>{item.name}</ItemLink>
    </span>
  );
}

function UsedIn({ recipe, itemId }: { recipe: Recipe; itemId: number }) {
  const amount = recipe.costs.find(([id]) => id === itemId)?.[1] ?? 0;
  return (
    <li className="rounded-md bg-surface-sunken px-4 py-3">
      <div className="ic-strong">
        {recipe.product ? <ItemName itemId={recipe.product[0]} /> : recipe.name}
      </div>
      <div className="ic-small ic-muted mt-1">
        Uses {formatGoldPrice(amount)} · {formatLevels(recipe)}
      </div>
    </li>
  );
}
