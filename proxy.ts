// Proxy Next.js : redirige vers la connexion les pages qui demandent une session.

import { NextResponse, type NextRequest } from "next/server"

import { SESSION_COOKIE } from "@/lib/auth/session-cookies"
import { safeRedirectPath } from "@/lib/auth/redirect"
import { AUTH_PAGES, PROTECTED_PAGES, ROUTES } from "@/lib/navigation/routes"

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const isLoggedIn = request.cookies.has(SESSION_COOKIE)

  if (
    !isLoggedIn &&
    PROTECTED_PAGES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    )
  ) {
    const loginUrl = new URL(ROUTES.login, request.url)
    loginUrl.searchParams.set("next", pathname)
    return NextResponse.redirect(loginUrl)
  }
  if (isLoggedIn && AUTH_PAGES.includes(pathname)) {
    return NextResponse.redirect(
      new URL(safeRedirectPath(searchParams.get("next")), request.url)
    )
  }
  return NextResponse.next()
}

export const config = {
  matcher: [
    "/publish/:path*",
    "/community/:path*",
    "/posts/:path*",
    "/me/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/complete-profile",
  ],
}
