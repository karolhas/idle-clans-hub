export type PricePeriod = "1d" | "7d" | "30d" | "1y";

/** Items offered or wanted at one price. */
export interface PriceLevel {
  price: number;
  volume: number;
}

export interface ItemOffers {
  /** Cheapest first. */
  sellOffers: PriceLevel[];
  /** Best paying first. */
  buyOffers: PriceLevel[];
  // Averages are 0 when nothing was sold in that time
  averagePrice1d: number;
  averagePrice7d: number;
  averagePrice30d: number;
  volume1d: number;
}

/** All trades between this time and the next point. */
export interface PricePoint {
  /** Unix time in ms. */
  time: number;
  average: number;
  low: number;
  high: number;
  volume: number;
}
