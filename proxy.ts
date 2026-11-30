// Proxy Next.js : redirige vers la connexion les pages qui demandent une session.

import { NextResponse, type NextRequest } from "next/server"

import { SESSION_COOKIE } from "@/lib/auth/session-cookies"
import { safeRedirectPath } from "@/lib/auth/redirect"

const PROTECTED_ROUTES = ["/publish", "/me"]
const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
]

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const isLoggedIn = request.cookies.has(SESSION_COOKIE)

  if (
    !isLoggedIn &&
    PROTECTED_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    )
  ) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("next", pathname)
    return NextResponse.redirect(loginUrl)
  }
  if (isLoggedIn && AUTH_ROUTES.includes(pathname)) {
    return NextResponse.redirect(
      new URL(safeRedirectPath(searchParams.get("next")), request.url)
    )
  }
  return NextResponse.next()
}

export const config = {
  matcher: [
    "/publish/:path*",
    "/me/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ],
}
