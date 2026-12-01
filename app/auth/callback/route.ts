// Retour de Google / GitHub via le service auth : échange le code contre une session, puis redirige.

import { NextResponse, type NextRequest } from "next/server"

import { exchangeOAuthCode } from "@/lib/api/auth/oauth"
import { ApiUnavailableError, isApiError } from "@/lib/api/http"
import { safeRedirectPath } from "@/lib/auth/redirect"
import { setSession } from "@/lib/auth/session"
import {
  completeProfileHref,
  loginErrorHref,
  type OAuthError,
} from "@/lib/navigation/routes"

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const next = safeRedirectPath(searchParams.get("next"))
  const code = searchParams.get("code")
  const fail = (error: OAuthError) =>
    NextResponse.redirect(new URL(loginErrorHref(error, next), request.url))

  if (searchParams.get("error")) return fail("oauth_denied")
  if (!code) return fail("oauth_failed")

  try {
    const session = await exchangeOAuthCode(code)
    await setSession(session.token, session.refreshToken)
    const destination = session.needsOnboarding
      ? completeProfileHref(next)
      : next
    return NextResponse.redirect(new URL(destination, request.url))
  } catch (error) {
    if (error instanceof ApiUnavailableError || isApiError(error, 404))
      return fail("oauth_unavailable")
    return fail("oauth_failed")
  }
}
