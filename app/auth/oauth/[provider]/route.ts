// Démarre la connexion Google / GitHub : redirige vers le service auth, qui renvoie ensuite sur /auth/callback.

import { NextResponse, type NextRequest } from "next/server"

import { isOAuthProvider, oauthStartUrl } from "@/lib/api/auth/oauth"
import { safeRedirectPath } from "@/lib/auth/redirect"
import { loginErrorHref, oauthCallbackHref } from "@/lib/navigation/routes"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params
  const next = safeRedirectPath(request.nextUrl.searchParams.get("next"))

  const startUrl = isOAuthProvider(provider)
    ? oauthStartUrl(
        provider,
        new URL(oauthCallbackHref(next), request.url).toString()
      )
    : null

  return NextResponse.redirect(
    startUrl ?? new URL(loginErrorHref("oauth_unavailable", next), request.url)
  )
}
