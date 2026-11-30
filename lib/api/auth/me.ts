// Service auth : GET /me, le compte connecté.

import { apiData } from "@/lib/api/http"

type ApiMe = {
  id: string
  email: string
  username?: string
  first_name?: string
  last_name?: string
  bio?: string | null
  github_url?: string | null
  created_at?: string
}

export async function fetchMe(token: string): Promise<ApiMe | null> {
  try {
    return await apiData<ApiMe>("auth", "/me", { token })
  } catch {
    return null
  }
}
