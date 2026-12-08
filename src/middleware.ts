import type { NextFetchEvent, NextMiddleware, NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const authenticatedMiddleware: NextMiddleware = auth((request, _event: NextFetchEvent) => {
  if (!request.auth?.user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
});

export default function middleware(request: NextRequest, event: NextFetchEvent) {
  const pathname = request.nextUrl.pathname;
  if (process.env.SHOWCASE_ONLY === "true") {
    if (pathname === "/") return NextResponse.redirect(new URL("/showcase", request.url));
    if (pathname === "/showcase") return NextResponse.next();
    return new NextResponse(null, { status: 404 });
  }
  if (/^\/(dashboard|trips|profile)(\/|$)/.test(pathname)) {
    return authenticatedMiddleware(request, event);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static).*)"],
};
