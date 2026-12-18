import type { ApiResponse } from "./types";

function isApiResponse<T>(value: T | ApiResponse<T>): value is ApiResponse<T> {
  if (typeof value !== "object" || value === null) return false;

  const candidate = value as Partial<ApiResponse<unknown>>;
  return (
    typeof candidate.success === "boolean" &&
    typeof candidate.statusCode === "number" &&
    typeof candidate.message === "string" &&
    typeof candidate.timestamp === "string" &&
    "data" in candidate
  );
}

export function unwrapApiResponse<T>(value: T | ApiResponse<T>): T {
  return isApiResponse(value) ? value.data : value;
}
