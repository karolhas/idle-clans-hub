import { useQuery } from "@tanstack/react-query";
import { fetchGameNews, fetchHolidayEvent } from "@/lib/api/apiService";
import type { GameNews, HolidayEvent } from "@/types/news.types";

const NEWS_COUNT = 20;

export function useGameNewsQuery() {
  return useQuery<GameNews[], Error>({
    queryKey: ["game-news"],
    queryFn: () => fetchGameNews(NEWS_COUNT),
  });
}

export function useHolidayEventQuery() {
  return useQuery<HolidayEvent | null, Error>({
    queryKey: ["holiday-event"],
    queryFn: fetchHolidayEvent,
    retry: false,
  });
}
