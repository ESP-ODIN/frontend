// Proxy Next.js : garde la session à jour (rafraîchit le token d'accès avant
// qu'il expire) et redirige vers la connexion les pages qui demandent une session.

import { NextResponse, type NextRequest } from "next/server"

import {
  REFRESH_COOKIE,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
} from "@/lib/auth/session-cookies"
import { updateSession, type SessionUpdate } from "@/lib/auth/session-refresh"
import { safeRedirectPath } from "@/lib/auth/redirect"
import { AUTH_PAGES, PROTECTED_PAGES, ROUTES } from "@/lib/navigation/routes"

// Reporte la nouvelle session sur la requête (pour que la page rendue la voie
// tout de suite) ou sur la réponse (pour que le navigateur la garde).
function applyToRequest(request: NextRequest, update: SessionUpdate) {
  if (update.status === "refreshed") {
    request.cookies.set(SESSION_COOKIE, update.token)
    request.cookies.set(REFRESH_COOKIE, update.refreshToken)
  } else if (update.status === "signed-out") {
    request.cookies.delete(SESSION_COOKIE)
    request.cookies.delete(REFRESH_COOKIE)
  }
}

function applyToResponse(response: NextResponse, update: SessionUpdate) {
  if (update.status === "refreshed") {
    response.cookies.set(SESSION_COOKIE, update.token, SESSION_COOKIE_OPTIONS)
    response.cookies.set(
      REFRESH_COOKIE,
      update.refreshToken,
      SESSION_COOKIE_OPTIONS
    )
  } else if (update.status === "signed-out") {
    response.cookies.delete(SESSION_COOKIE)
    response.cookies.delete(REFRESH_COOKIE)
  }
  return response
}

function route(request: NextRequest, isLoggedIn: boolean): NextResponse {
  const { pathname, searchParams } = request.nextUrl

  if (
    !isLoggedIn &&
    PROTECTED_PAGES.some(
      (page) => pathname === page || pathname.startsWith(`${page}/`)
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
  return NextResponse.next({ request: { headers: request.headers } })
}

export async function proxy(request: NextRequest) {
  const update = await updateSession(
    request.cookies.get(SESSION_COOKIE)?.value,
    request.cookies.get(REFRESH_COOKIE)?.value
  )
  applyToRequest(request, update)
  const isLoggedIn = request.cookies.has(SESSION_COOKIE)
  return applyToResponse(route(request, isLoggedIn), update)
}

export const config = {
  // Toutes les pages et actions serveur, sauf les fichiers statiques.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|woff2?)$).*)",
  ],
}
