import { NextResponse, type NextRequest } from "next/server";

/**
 * Cheap first gate: send visitors without a session cookie to the right login page.
 * This is a UX convenience only — the API enforces every permission, and the client
 * additionally checks the user's role before rendering admin screens.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = req.cookies.has("bh_rt");
  const isProtectedCustomerRoute =
    pathname === "/account" ||
    ["/account/bookings", "/account/product-orders", "/account/profile"].some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    );

  if (!hasSession) {
    if (
      pathname.startsWith("/admin") &&
      !pathname.startsWith("/admin/login") &&
      !pathname.startsWith("/admin/reset-password") &&
      !pathname.startsWith("/admin/forgot-password")
    ) {
      const url = new URL("/admin/login", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (isProtectedCustomerRoute) {
      const url = new URL("/account/login", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account", "/account/:path*"],
};
