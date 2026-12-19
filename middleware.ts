/**
 * Combined middleware:
 *   - Admin paths (/admin, /login): NextAuth attaches session to req.auth.
 *     Actual gating happens in the admin layout via `requireUser()`.
 *   - Public paths: next-intl handles locale detection / redirects.
 *
 * NextAuth v5's `auth(handler)` is the only way to invoke middleware-side
 * session lookup — calling `auth(req)` directly is not supported.
 */
import createIntlMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { routing } from "./i18n/routing";
import { rbac } from "./rbac";

const intlMiddleware = createIntlMiddleware(routing);

const { auth: combinedAuth } = NextAuth(rbac.authConfig);

// Admin / login: session is on req.auth via the wrapper. We just let the
// request through — the admin layout calls requireUser().
const adminMiddleware = combinedAuth(() => NextResponse.next());

// NextAuth hanya untuk /admin dan /login. Kalau membungkus halaman publik,
// tiap respons diberi Set-Cookie dan `no-store`, jadi CDN tidak menyimpannya.
export default function middleware(
  ...args: Parameters<typeof adminMiddleware>
) {
  const { pathname } = args[0].nextUrl;
  if (pathname.startsWith("/admin") || pathname.startsWith("/login")) {
    return adminMiddleware(...args);
  }
  // Public: hand off to next-intl for locale handling.
  return intlMiddleware(args[0]);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|studio|.*\\..*).*)"],
};
