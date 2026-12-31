import { PRICES_URL } from '@/lib/api/config';
import { proxyCached } from '@/lib/api/proxy';

const MAX_AGE = 60;

export const GET = () =>
  proxyCached(`${PRICES_URL}/latest?includeAveragePrice=true`, MAX_AGE);
