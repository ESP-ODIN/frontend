// Service auth : connexion Google / GitHub (routes OAuth pas encore disponibles côté back).

import { apiData, apiRequest } from "@/lib/api/http"

export const OAUTH_PROVIDERS = ["google", "github"] as const
export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number]

export function isOAuthProvider(value: string): value is OAuthProvider {
  return (OAUTH_PROVIDERS as readonly string[]).includes(value)
}

export function oauthStartUrl(
  provider: OAuthProvider,
  callbackUrl: string
): string | null {
  const publicUrl = process.env.AUTH_PUBLIC_URL
  if (!publicUrl) return null
  const query = new URLSearchParams({ redirect_uri: callbackUrl })
  return `${publicUrl}/oauth/${provider}/start?${query}`
}

export type OAuthSession = {
  token: string
  refreshToken?: string
  needsOnboarding: boolean
}

type ApiOAuthSession = {
  access_token: string
  refresh_token?: string
  needs_onboarding?: boolean
}

export async function exchangeOAuthCode(code: string): Promise<OAuthSession> {
  const session = await apiData<ApiOAuthSession>("auth", "/oauth/exchange", {
    method: "POST",
    body: { code },
  })
  return {
    token: session.access_token,
    refreshToken: session.refresh_token,
    needsOnboarding: session.needs_onboarding ?? false,
  }
}

export type CompleteProfilePayload = { username: string; date_of_birth: string }

export function completeOAuthProfile(
  payload: CompleteProfilePayload,
  token: string
): Promise<void> {
  return apiRequest("auth", "/oauth/complete", {
    method: "POST",
    body: payload,
    token,
  })
}
