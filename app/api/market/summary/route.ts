import { PRICES_URL } from '@/lib/api/config';
import { proxyCached } from '@/lib/api/proxy';

const MAX_AGE = 5 * 60;

export const GET = () => proxyCached(`${PRICES_URL}/summary?period=1d`, MAX_AGE);
