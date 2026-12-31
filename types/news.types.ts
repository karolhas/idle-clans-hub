/** News from the developers of the game. */
export interface GameNews {
  title: string;
  /** Short HTML, often empty. */
  body: string | null;
  linkUrl: string | null;
  publishedAt: string;
}

/** Event such as Christmas, with more XP for everyone. */
export interface HolidayEvent {
  active: boolean;
  eventType: string;
  startTime: string;
  donationsOpen: boolean;
  donationsEndTime: string;
  estimatedEndTime: string;
  /** Percent. */
  experienceBoost: number;
}
