import recipesData from "./recipes.json";

/** recipes.json is generated: refresh it with `npm run update-game-data`. */
export interface Recipe {
  skill: string;
  name: string;
  /** Required level by skill. */
  levels: Record<string, number>;
  /** Before boosts; 0 when it is instant. */
  seconds: number;
  xp: number;
  /** Items used, as [item id, amount]. */
  costs: [number, number][];
  /** Item made, as [item id, amount]; absent when nothing or something random. */
  product?: [number, number];
}

const recipes = recipesData as unknown as Recipe[];

export const getRecipesMaking = (itemId: number): Recipe[] =>
  recipes.filter(({ product }) => product?.[0] === itemId);

export const getRecipesUsing = (itemId: number): Recipe[] =>
  recipes.filter(({ costs }) => costs.some(([id]) => id === itemId));
