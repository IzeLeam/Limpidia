import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/features/auth/auth";
import { safeNext } from "@/features/auth/safe-next";

// path prefix -> required role (undefined = any signed-in user)
const protectedRoutes: Record<string, string | undefined> = {
  "/dossier": undefined,
  "/comparaisons": undefined,
  "/compte": undefined,
  "/avis": undefined,
  "/retractation": undefined,
  "/declaration": undefined,
  "/admin": "admin",
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const entry = Object.entries(protectedRoutes).find(
    ([prefix]) => pathname === prefix || pathname.startsWith(prefix + "/"),
  );
  const session = await auth.api.getSession({ headers: request.headers });

  if (entry) {
    if (!session) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (entry[1] && session.user.role !== entry[1]) {
      return NextResponse.redirect(new URL("/dossier", request.url));
    }
  }

  // signed-in users skip the login page (also lands users after the email verification link)
  if (pathname === "/login" && session) {
    const next = safeNext(request.nextUrl.searchParams.get("next"));
    return NextResponse.redirect(new URL(next, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dossier/:path*",
    "/comparaisons/:path*",
    "/compte/:path*",
    "/declaration",
    "/avis",
    "/retractation",
    "/admin/:path*",
    "/login",
  ],
};
