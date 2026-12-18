// URLs de l'application : chaque lien du site passe par ici, jamais de chemin écrit à la main.

export const ROUTES = {
  home: "/",
  marketplace: "/marketplace",
  community: "/community",
  publish: "/publish",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  confirmEmail: "/confirm-email",
  completeProfile: "/complete-profile",
  oauthCallback: "/auth/callback",
} as const

export const ACCOUNT_ROUTES = {
  profile: "/me",
  settings: "/me/settings",
  dashboard: "/me/dashboard",
  notifications: "/me/notifications",
} as const

export const PAGE_PREFIXES = {
  agent: "/agents",
  user: "/users",
  post: "/posts",
} as const

export const AUTH_PAGES: string[] = [
  ROUTES.login,
  ROUTES.register,
  ROUTES.forgotPassword,
  ROUTES.resetPassword,
]

export const PAGES_WITHOUT_FOOTER: string[] = [
  ...AUTH_PAGES,
  ROUTES.confirmEmail,
  ROUTES.completeProfile,
]

export const PROTECTED_PAGES: string[] = [
  ROUTES.publish,
  ROUTES.completeProfile,
  ROUTES.community,
  PAGE_PREFIXES.post,
  ACCOUNT_ROUTES.profile,
]

export function newVersionHref(agentId: string): string {
  return `${ROUTES.publish}?agent=${encodeURIComponent(agentId)}`
}

export function agentHref(agentId: string): string {
  return `${PAGE_PREFIXES.agent}/${encodeURIComponent(agentId)}`
}

export function userHref(userId: string): string {
  return `${PAGE_PREFIXES.user}/${encodeURIComponent(userId)}`
}

export function tagHref(tag: string): string {
  return `${ROUTES.marketplace}?tag=${encodeURIComponent(tag)}`
}

export function marketplaceSearchHref(query: string): string {
  return `${ROUTES.marketplace}?q=${encodeURIComponent(query)}`
}

export function loginHref(next: string): string {
  return `${ROUTES.login}?next=${encodeURIComponent(next)}`
}

export function composePostHref(agentName?: string): string {
  const params = new URLSearchParams({ compose: "1" })
  if (agentName) params.set("agent", agentName)
  return `${ROUTES.community}?${params}`
}

export function communityTagHref(tag: string): string {
  return `${ROUTES.community}?tag=${encodeURIComponent(tag)}`
}

export function postHref(postId: string): string {
  return `${PAGE_PREFIXES.post}/${encodeURIComponent(postId)}`
}

export function commentAnchor(commentId: string): string {
  return `comment-${commentId}`
}

export function postCommentHref(postId: string, commentId: string): string {
  return `${postHref(postId)}#${commentAnchor(commentId)}`
}

export const AGENT_TABS = [
  "overview",
  "reviews",
  "discussions",
  "changelog",
] as const

export type AgentTab = (typeof AGENT_TABS)[number]

export function agentTabHref(agentId: string, tab: AgentTab): string {
  return `${agentHref(agentId)}#${tab}`
}

export type OAuthError = "oauth_denied" | "oauth_failed" | "oauth_unavailable"

export function oauthStartHref(provider: string, next: string): string {
  return `/auth/oauth/${provider}?next=${encodeURIComponent(next)}`
}

export function oauthCallbackHref(next: string): string {
  return `${ROUTES.oauthCallback}?next=${encodeURIComponent(next)}`
}

export function loginErrorHref(error: OAuthError, next: string): string {
  return `${loginHref(next)}&error=${error}`
}

export function completeProfileHref(next: string): string {
  return `${ROUTES.completeProfile}?next=${encodeURIComponent(next)}`
}
