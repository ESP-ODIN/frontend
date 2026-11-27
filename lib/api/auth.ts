const AUTH_API_URL = process.env.AUTH_API_URL

type ApiUser = { ID: string; Email: string }
type ApiAuthResponse = {
  message: string
  data?: { user: ApiUser; access_token?: string; refresh_token?: string; token?: string }
}

export type AvailabilityField = "email" | "username"

/** `field` : le champ en cause quand l'API le précise (409 du register : email ou username pris). */
export type AuthResult = { ok: true } | { ok: false; error: string; field?: AvailabilityField }
/** `refreshToken` n'est renvoyé que par /login (/register donne seulement `token`). */
export type ApiAuthResult =
  | { ok: true; token: string; refreshToken?: string }
  | { ok: false; error: string; field?: AvailabilityField }

export type LoginPayload = { email: string; password: string }

export type RegisterPayload = {
  username: string
  first_name: string
  last_name: string
  date_of_birth: string // YYYY-MM-DD
  email: string
  password: string
}

const ERROR_MESSAGES: Record<number, string> = {
  400: "Invalid email or password format.",
  401: "Incorrect email or password.",
  409: "An account already exists with this email.",
  429: "Too many attempts, please try again later.",
}

async function postAuth(path: "login" | "register", payload: LoginPayload | RegisterPayload): Promise<ApiAuthResult> {
  try {
    const response = await fetch(`${AUTH_API_URL}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      if (response.status === 409) {
        const { message } = (await response.json().catch(() => ({}))) as { message?: string }
        if (message?.includes("username")) {
          return { ok: false, error: "This username is already taken.", field: "username" }
        }
        return { ok: false, error: ERROR_MESSAGES[409], field: "email" }
      }
      const errorMessage = ERROR_MESSAGES[response.status] || "An unexpected error occurred."
      return { ok: false, error: errorMessage }
    }

    const data: ApiAuthResponse = await response.json()
    const token = data.data?.access_token ?? data.data?.token
    if (token) {
      return { ok: true, token, refreshToken: data.data?.refresh_token }
    } else {
      return { ok: false, error: data.message }
    }
  } catch {
    return { ok: false, error: "Network error. Please try again later." }
  }
}

export async function login(payload: LoginPayload): Promise<ApiAuthResult> {
  return postAuth("login", payload)
}

export async function register(payload: RegisterPayload): Promise<ApiAuthResult> {
  return postAuth("register", payload)
}

type ApiAvailabilityResponse = {
  data?: { email_available?: boolean; username_available?: boolean }
}

export async function checkAvailability(field: AvailabilityField, value: string): Promise<boolean | null> {
  try {
    const response = await fetch(`${AUTH_API_URL}/availability?${new URLSearchParams({ [field]: value })}`, {
      cache: "no-store",
    })
    if (!response.ok) return null

    const { data }: ApiAvailabilityResponse = await response.json()
    const available = field === "email" ? data?.email_available : data?.username_available
    return available ?? null
  } catch {
    return null
  }
}

export async function requestPasswordReset(email: string): Promise<AuthResult> {
  try {
    const response = await fetch(`${AUTH_API_URL}/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })
    if (response.ok) return { ok: true }
    if (response.status === 400) return { ok: false, error: "Please enter a valid email address." }
    return { ok: false, error: ERROR_MESSAGES[response.status] || "An unexpected error occurred." }
  } catch {
    return { ok: false, error: "Network error. Please try again later." }
  }
}

export type ResetPasswordPayload = { token: string; password: string }

export async function resetPassword({ token, password }: ResetPasswordPayload): Promise<AuthResult> {
  try {
    const response = await fetch(`${AUTH_API_URL}/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, new_password: password }),
    })
    if (response.ok) return { ok: true }
    if (response.status === 400) {
      // 400 couvre le token invalide/expiré/déjà utilisé et un mot de passe hors 8–72 caractères.
      const { message } = (await response.json().catch(() => ({}))) as { message?: string }
      if (message?.includes("token")) {
        return { ok: false, error: "This reset link is invalid or has expired. Please request a new one." }
      }
      return { ok: false, error: "Your password must be between 8 and 72 characters." }
    }
    return { ok: false, error: ERROR_MESSAGES[response.status] || "An unexpected error occurred." }
  } catch {
    return { ok: false, error: "Network error. Please try again later." }
  }
}

export type OAuthProvider = "google" | "github"

export async function signInWithOAuth(provider: OAuthProvider): Promise<void> {
  console.info(`[auth] oauth redirect -> ${provider}`)
}
