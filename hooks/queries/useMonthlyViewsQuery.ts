import { useQuery } from "@tanstack/react-query";

const REFRESH_INTERVAL = 15 * 60 * 1000;

interface AnalyticsResponse {
  views: number;
}

async function fetchMonthlyViews(): Promise<AnalyticsResponse> {
  const res = await fetch('/api/analytics');
  if (!res.ok) throw new Error('Failed to fetch monthly views');
  return res.json();
}

export function useMonthlyViewsQuery() {
  return useQuery<AnalyticsResponse, Error>({
    queryKey: ['monthly-views'],
    queryFn: fetchMonthlyViews,
    staleTime: REFRESH_INTERVAL,
    refetchInterval: REFRESH_INTERVAL,
  });
}
