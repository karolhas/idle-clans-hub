"use client";

import { useMemo } from "react";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import { createMarketPrice } from "@/utils/calculator/petCalculator";
import { formatTime } from "@/utils/calculator/format";
import { getItem } from "@/utils/gamedata/items";
import {
  getRecipesMaking,
  getRecipesUsing,
  type Recipe,
} from "@/utils/gamedata/recipes";
import { formatGoldPrice } from "@/utils/items/priceChart";
import ItemIcon from "./ItemIcon";
import ItemLink from "./ItemLink";
import Panel from "./Panel";

type GetPrice = ((itemId: number) => number) | null;

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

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
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
      <p className="text-sm text-gray-300">{facts.join(" · ")}</p>
      {costs.length > 0 && (
        <>
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-400">
                <th className="pb-2 text-left font-medium">Material</th>
                <th className="pb-2 text-right font-medium">Amount</th>
                <th className="pb-2 text-right font-medium">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {costs.map(([id, used]) => (
                <tr key={id}>
                  <td className="py-2 text-white">
                    <ItemName itemId={id} />
                  </td>
                  <td className="py-2 text-right text-gray-300">
                    {formatGoldPrice(used)}
                  </td>
                  <td className="py-2 text-right text-gray-300">
                    <Cost value={getPrice && getPrice(id) * used} />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-white/10 font-semibold text-white">
                <td className="pt-2" colSpan={2}>
                  {amount > 1 ? "Materials for each item made" : "All materials"}
                </td>
                <td className="pt-2 text-right">
                  <Cost value={total === null ? null : total / amount} />
                </td>
              </tr>
            </tfoot>
          </table>
          <p className="mt-3 text-xs text-gray-500">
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
    <li className="rounded-xl border border-white/10 bg-black/20 p-3 text-sm">
      <div className="text-white font-medium">
        {recipe.product ? <ItemName itemId={recipe.product[0]} /> : recipe.name}
      </div>
      <div className="mt-1 text-xs text-gray-400">
        Uses {formatGoldPrice(amount)} · {formatLevels(recipe)}
      </div>
    </li>
  );
}
