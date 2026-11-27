import { getSafeCallbackUrl } from "@/lib/callback-url";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname, search, searchParams } = req.nextUrl;

  const sessionToken =
    req.cookies.get("authjs.session-token")?.value ||
    req.cookies.get("__Secure-authjs.session-token")?.value ||
    req.cookies.get("next-auth.session-token")?.value ||
    req.cookies.get("__Secure-next-auth.session-token")?.value;

  const isLoggedIn = !!sessionToken;

  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isBookingRoute = /^\/cars\/[^/]+\/book$/.test(pathname);
  const isProtectedRoute =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/account") ||
    isBookingRoute;

  if (isAuthPage && isLoggedIn) {
    const target = getSafeCallbackUrl(searchParams.get("callbackUrl"));
    return NextResponse.redirect(new URL(target, req.url));
  }

  if (isProtectedRoute && !isLoggedIn) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/account/:path*",
    "/cars/:id/book",
    "/login",
    "/register",
  ],
};
