import { NextResponse, type NextRequest } from "next/server";

import { auth } from "./features/auth/auth";
import { safeNext } from "./features/auth/safe-next";

// A new page here also goes in `config.matcher` below: Next.js reads that list without running this file.
const MEMBER_PAGES = [
  "/dossier",
  "/comparaisons",
  "/compte",
  "/avis",
  "/retractation",
  "/declaration",
  "/merci",
  "/extension/connexion",
];
const ADMIN_PAGES = ["/admin"];

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const redirectTo = (path: string) => NextResponse.redirect(new URL(path, request.url));
  const isIn = (pages: string[]) =>
    pages.some((page) => pathname === page || pathname.startsWith(`${page}/`));

  const session = await auth.api.getSession({ headers: request.headers });
  const isAdminPage = isIn(ADMIN_PAGES);

  if (!session && (isAdminPage || isIn(MEMBER_PAGES)))
    return redirectTo(`/login?${new URLSearchParams({ next: pathname })}`);
  if (session && isAdminPage && session.user.role !== "admin") return redirectTo("/dossier");
  // Signed-in users skip the login page
  if (session && pathname === "/login") return redirectTo(safeNext(searchParams.get("next")));
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dossier/:path*",
    "/comparaisons/:path*",
    "/compte/:path*",
    "/declaration",
    "/merci",
    "/extension/connexion",
    "/avis",
    "/retractation",
    "/admin/:path*",
    "/login",
  ],
};
