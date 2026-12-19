import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "./proxy";

describe("proxy customer route gate", () => {
  it.each([
    "/account",
    "/account/bookings",
    "/account/bookings/BH-12345",
    "/account/product-orders",
    "/account/product-orders/BHO-261218-AB12C",
    "/account/profile",
  ])("redirects unauthenticated visits to %s", (pathname) => {
    const response = proxy(new NextRequest(`https://broomz.test${pathname}`));

    expect(response.headers.get("location")).toBe(
      `https://broomz.test/account/login?next=${encodeURIComponent(pathname)}`,
    );
  });

  it.each([
    "/account/login",
    "/account/register",
    "/account/forgot-password",
    "/account/reset-password",
  ])("leaves public auth route %s accessible", (pathname) => {
    const response = proxy(new NextRequest(`https://broomz.test${pathname}`));

    expect(response.headers.get("location")).toBeNull();
  });

  it("allows protected customer routes when a refresh cookie exists", () => {
    const request = new NextRequest("https://broomz.test/account/profile", {
      headers: { cookie: "bh_rt=session" },
    });

    expect(proxy(request).headers.get("location")).toBeNull();
  });
});
