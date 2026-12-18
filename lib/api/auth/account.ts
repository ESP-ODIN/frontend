// Service auth : déconnexion, mot de passe, email et suppression du compte connecté.

import { apiRequest } from "@/lib/api/http"

export function logout(
  refreshToken: string,
  token: string,
  everywhere = false
): Promise<void> {
  return apiRequest("auth", `/logout${everywhere ? "?all=true" : ""}`, {
    method: "POST",
    body: { refresh_token: refreshToken },
    token,
  })
}

// Révoque tous les refresh tokens : il faut se reconnecter ensuite.
export function changePassword(
  currentPassword: string,
  newPassword: string,
  token: string
): Promise<void> {
  return apiRequest("auth", "/password", {
    method: "PATCH",
    body: { current_password: currentPassword, new_password: newPassword },
    token,
  })
}

// Envoie un lien de confirmation à la nouvelle adresse : rien ne change avant le clic.
export function requestEmailChange(
  newEmail: string,
  password: string,
  token: string
): Promise<void> {
  return apiRequest("auth", "/email", {
    method: "PATCH",
    body: { new_email: newEmail, password },
    token,
  })
}

// Lien reçu par email : applique la nouvelle adresse et révoque toutes les sessions.
export function confirmEmailChange(confirmToken: string): Promise<void> {
  return apiRequest("auth", "/email/confirm", {
    method: "POST",
    body: { token: confirmToken },
  })
}

export function deleteAccount(
  password: string,
  deleteAgents: boolean,
  token: string
): Promise<void> {
  return apiRequest("auth", "/account", {
    method: "DELETE",
    body: { password, delete_agents: deleteAgents },
    token,
    timeoutMs: 15_000,
  })
}
