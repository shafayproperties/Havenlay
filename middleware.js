import { NextResponse } from "next/server";

export function middleware(request) {
  const hostname = request.headers.get("host")?.split(":")[0]?.toLowerCase();
  const pathname = request.nextUrl.pathname;

  if (hostname !== "vendor.shafayproperties.com") {
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const routes = {
    "/": "/vendor/login",
    "/login": "/vendor/login",
    "/dashboard": "/vendor/dashboard",
    "/properties": "/vendor/properties",
    "/profile": "/vendor/profile",
    "/support": "/vendor/support",
  };

  const destination =
    routes[pathname] ||
    (pathname.startsWith("/vendor/") ? pathname : "/vendor/login");

  const url = request.nextUrl.clone();
  url.pathname = destination;

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-havenlay-vendor-portal", "true");

  return NextResponse.rewrite(url, {
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
