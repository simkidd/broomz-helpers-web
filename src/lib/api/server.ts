import 'server-only';
import { API_URL } from '@/lib/env';

export class ServerApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Server-component fetch with ISR caching. Failures throw — pages render an honest error state, never fake data. */
export async function serverGet<T>(path: string, revalidate = 60): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
  } catch {
    throw new ServerApiError(0, 'The service is temporarily unreachable.');
  }
  if (!res.ok) throw new ServerApiError(res.status, res.status === 404 ? 'Not found' : 'The service returned an error.');
  return (await res.json()) as T;
}

/** Same, but returns null instead of throwing (use for optional enhancements like footer contact info). */
export async function serverGetOrNull<T>(path: string, revalidate = 300): Promise<T | null> {
  try { return await serverGet<T>(path, revalidate); } catch { return null; }
}
