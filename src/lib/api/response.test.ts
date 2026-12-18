import { describe, expect, it } from "vitest";
import { unwrapApiResponse } from "./response";

describe("unwrapApiResponse", () => {
  it("returns the payload from the standard API response envelope", () => {
    const data = { id: "booking-1" };

    expect(
      unwrapApiResponse({
        success: true,
        statusCode: 200,
        message: "Request successful",
        data,
        timestamp: "2026-12-17T00:00:00.000Z",
      }),
    ).toBe(data);
  });

  it("leaves unwrapped payloads with a data property intact", () => {
    const paginated = {
      data: [{ id: "booking-1" }],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1, hasNext: false, hasPrev: false },
    };

    expect(unwrapApiResponse(paginated)).toBe(paginated);
  });
});
