import "server-only";
import { API_URL } from "@/lib/env";
import { unwrapApiResponse } from "./response";
import type { ApiResponse } from "./types";

export class ServerApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Server-component fetch with no-store so admin updates reflect immediately. Failures throw — pages render an honest error state, never fake data. */
export async function serverGet<T>(path: string, _revalidate = 0): Promise<T> {
  void _revalidate;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  } catch {
    throw new ServerApiError(0, "The service is temporarily unreachable.");
  }
  if (!res.ok)
    throw new ServerApiError(
      res.status,
      res.status === 404 ? "Not found" : "The service returned an error.",
    );
  const payload = (await res.json()) as T | ApiResponse<T>;
  return unwrapApiResponse(payload);
}

/** Same, but returns null instead of throwing (use for optional enhancements like footer contact info). */
export async function serverGetOrNull<T>(
  path: string,
  revalidate = 300,
): Promise<T | null> {
  try {
    return await serverGet<T>(path, revalidate);
  } catch {
    return null;
  }
}
