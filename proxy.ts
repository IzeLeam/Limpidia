import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";

// path prefix -> required role (undefined = any signed-in user)
const protectedRoutes: Record<string, string | undefined> = {
  "/dashboard": undefined,
  "/pro": undefined,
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
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/pro/:path*", "/admin/:path*", "/login"],
};
