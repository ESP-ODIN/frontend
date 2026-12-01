// Mock : modification du compte, en attendant PATCH /me.

import type { CurrentUser } from "@/lib/auth/current-user"
import { readMock, writeMock } from "@/lib/api/mock-storage"

const STORAGE_KEY = "odin:profile-settings:v1"
const CHANGE_EVENT = "odin:profile-changed"

export type ProfileValues = {
  firstName: string
  lastName: string
  username: string
  bio: string
  githubUrl: string
}

type MutationResult =
  { ok: true } | { ok: false; error: string; field?: string }

export const EMPTY_PROFILE: ProfileValues = {
  firstName: "",
  lastName: "",
  username: "",
  bio: "",
  githubUrl: "",
}

export async function getProfileValues(
  user?: Pick<
    CurrentUser,
    "firstName" | "lastName" | "username" | "bio" | "githubUrl" | "source"
  >
): Promise<ProfileValues> {
  if (user?.source === "api") {
    return {
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      username: user.username ?? "",
      bio: user.bio ?? "",
      githubUrl: user.githubUrl ?? "",
    }
  }
  return {
    ...EMPTY_PROFILE,
    ...readMock<Partial<ProfileValues>>(STORAGE_KEY, {}),
  }
}

export async function updateProfile(
  values: ProfileValues
): Promise<MutationResult> {
  writeMock(STORAGE_KEY, values)
  window.dispatchEvent(new Event(CHANGE_EVENT))
  return { ok: true }
}

export const changePassword: (
  currentPassword: string,
  newPassword: string
) => Promise<MutationResult> = async () => ({ ok: true })

export async function deleteAccount(): Promise<MutationResult> {
  return { ok: true }
}

export function onProfileChange(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback)
  return () => window.removeEventListener(CHANGE_EVENT, callback)
}
