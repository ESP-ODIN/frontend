// Actions serveur du compte : profil social, mot de passe, email et suppression.

"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"

import {
  changePassword,
  confirmEmailChange,
  deleteAccount,
  requestEmailChange,
} from "@/lib/api/auth/account"
import { login } from "@/lib/api/auth/auth"
import { ApiUnavailableError, isApiError } from "@/lib/api/http"
import { updateMyProfile, type ProfilePatch } from "@/lib/api/social/profiles"
import { validateNewPassword } from "@/lib/auth/password"
import {
  clearSession,
  getSessionAccount,
  getSessionProfile,
  getSessionToken,
  setSession,
} from "@/lib/auth/session"
import { isGithubUrlValid } from "@/lib/profiles/github"
import { ACCOUNT_ROUTES, loginHref } from "@/lib/navigation/routes"

export type AccountResult<Field extends string = string> =
  { ok: true } | { ok: false; error: string; field?: Field }

const SESSION_EXPIRED = "Your session has expired. Please sign in again."
const NETWORK_ERROR = "Network error. Please try again later."
const MAX_DISPLAY_NAME = 100
const MAX_URL_LENGTH = 500

export type ProfileInput = {
  displayName?: string
  bio?: string
  githubUrl?: string
  avatarUrl?: string
}

function isImageUrlValid(value: string): boolean {
  if (!value) return true
  if (value.length > MAX_URL_LENGTH) return false
  try {
    return new URL(value).protocol === "https:"
  } catch {
    return false
  }
}

// PATCH /profiles/me (social) : seuls les champs fournis changent, une chaîne vide efface le champ.
export async function updateProfileAction(
  input: ProfileInput
): Promise<AccountResult<keyof ProfileInput>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: SESSION_EXPIRED }

  const patch: ProfilePatch = {}
  if (input.displayName !== undefined) {
    const value = input.displayName.trim()
    if (value.length > MAX_DISPLAY_NAME)
      return {
        ok: false,
        field: "displayName",
        error: `Use ${MAX_DISPLAY_NAME} characters at most.`,
      }
    patch.display_name = value
  }
  if (input.bio !== undefined) patch.bio = input.bio.trim()
  if (input.githubUrl !== undefined) {
    const value = input.githubUrl.trim().replace(/\/+$/, "")
    if (!isGithubUrlValid(value) || value.length > MAX_URL_LENGTH)
      return {
        ok: false,
        field: "githubUrl",
        error: "Use a GitHub link, like https://github.com/username.",
      }
    patch.github_url = value
  }
  if (input.avatarUrl !== undefined) {
    const value = input.avatarUrl.trim()
    if (!isImageUrlValid(value))
      return {
        ok: false,
        field: "avatarUrl",
        error: "Use an https:// image link.",
      }
    patch.avatar_url = value
  }

  try {
    await updateMyProfile(patch, token)
  } catch (error) {
    if (isApiError(error, 404))
      return {
        ok: false,
        error:
          "Your community profile doesn't exist yet, so it can't be edited.",
      }
    if (isApiError(error, 400))
      return {
        ok: false,
        error: "Some values were rejected. Check the links and try again.",
      }
    if (isApiError(error, 401)) return { ok: false, error: SESSION_EXPIRED }
    return { ok: false, error: NETWORK_ERROR }
  }
  refresh()
  return { ok: true }
}

type PasswordField = "current" | "next"

// PATCH /password révoque toutes les sessions : on se reconnecte aussitôt avec le nouveau mot de passe.
export async function changePasswordAction(
  currentPassword: string,
  newPassword: string
): Promise<AccountResult<PasswordField>> {
  const [token, account] = await Promise.all([
    getSessionToken(),
    getSessionAccount(),
  ])
  if (!token || !account) return { ok: false, error: SESSION_EXPIRED }

  const invalid = validateNewPassword(newPassword)
  if (invalid) return { ok: false, field: "next", error: invalid }

  try {
    await changePassword(currentPassword, newPassword, token)
  } catch (error) {
    if (isApiError(error, 401))
      return {
        ok: false,
        field: "current",
        error: "Your current password is incorrect.",
      }
    if (isApiError(error, 400))
      return {
        ok: false,
        field: "next",
        error: "Pick a password different from the current one.",
      }
    if (isApiError(error, 429))
      return {
        ok: false,
        error: "Too many attempts, please try again later.",
      }
    return { ok: false, error: NETWORK_ERROR }
  }

  const session = account.email
    ? await login({ email: account.email, password: newPassword })
    : null
  if (session?.ok) {
    const stored = await getSessionProfile(account.id)
    await setSession(
      session.token,
      session.refreshToken,
      session.profile ?? stored ?? undefined
    )
    return { ok: true }
  }
  await clearSession()
  redirect(loginHref(ACCOUNT_ROUTES.settings))
}

type EmailField = "email" | "password"

export async function requestEmailChangeAction(
  newEmail: string,
  password: string
): Promise<AccountResult<EmailField>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: SESSION_EXPIRED }

  try {
    await requestEmailChange(newEmail.trim(), password, token)
    return { ok: true }
  } catch (error) {
    if (isApiError(error, 401))
      return { ok: false, field: "password", error: "Incorrect password." }
    if (isApiError(error, 409))
      return {
        ok: false,
        field: "email",
        error: "An account already exists with this email.",
      }
    if (isApiError(error, 400))
      return {
        ok: false,
        field: "email",
        error: "Enter a valid email address.",
      }
    if (isApiError(error, 429))
      return {
        ok: false,
        error: "Too many attempts, please try again later.",
      }
    return { ok: false, error: NETWORK_ERROR }
  }
}

// Lien de l'email de confirmation : toutes les sessions sont révoquées, il faut se reconnecter.
export async function confirmEmailAction(
  confirmToken: string
): Promise<AccountResult> {
  try {
    await confirmEmailChange(confirmToken)
  } catch (error) {
    if (isApiError(error, 400))
      return {
        ok: false,
        error:
          "This confirmation link is invalid or has expired. Ask for a new one from your settings.",
      }
    if (isApiError(error, 409))
      return {
        ok: false,
        error: "Another account already uses this email address.",
      }
    return { ok: false, error: NETWORK_ERROR }
  }
  await clearSession()
  return { ok: true }
}

export async function deleteAccountAction(
  password: string,
  deleteAgents: boolean
): Promise<AccountResult<"password">> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: SESSION_EXPIRED }

  try {
    await deleteAccount(password, deleteAgents, token)
  } catch (error) {
    if (isApiError(error, 401))
      return { ok: false, field: "password", error: "Incorrect password." }
    if (isApiError(error, 502) || error instanceof ApiUnavailableError)
      return {
        ok: false,
        error:
          "The marketplace or community service couldn't confirm the deletion, so nothing was deleted. Please try again later.",
      }
    if (isApiError(error, 400))
      return { ok: false, field: "password", error: "Enter your password." }
    return { ok: false, error: NETWORK_ERROR }
  }
  await clearSession()
  return { ok: true }
}
