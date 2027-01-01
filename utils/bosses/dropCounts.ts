/** Number of each item, by the name of the character in lower case. */
export type DropCounts = Record<string, Record<string, number>>;

export const NO_DROP_COUNTS: DropCounts = {};
export const MAX_COUNT = 99_999;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const isCount = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) <= MAX_COUNT;

/** Leaves out what an older version or another program saved. */
export const parseDropCounts = (saved: string): DropCounts => {
  const data: unknown = JSON.parse(saved);
  if (!isObject(data)) return NO_DROP_COUNTS;
  return Object.fromEntries(
    Object.entries(data)
      .filter((entry): entry is [string, Record<string, unknown>] =>
        isObject(entry[1])
      )
      .map(([name, counts]) => [
        name,
        Object.fromEntries(
          Object.entries(counts).filter((entry): entry is [string, number] =>
            isCount(entry[1])
          )
        ),
      ])
  );
};
