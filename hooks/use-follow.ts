// Suivi d'une personne, avec mise à jour immédiate.

"use client"

import { useCallback, useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"

import {
  followUser,
  getFollowingIds,
  isFollowing,
  onFollowsChange,
  unfollowUser,
} from "@/lib/api/social/follows"
import { loginHref } from "@/lib/navigation/routes"

export function useFollow(userId: string, isLoggedIn: boolean) {
  const router = useRouter()
  const pathname = usePathname()
  const [following, setFollowing] = useState(false)

  useEffect(() => {
    if (!isLoggedIn) return
    const refresh = () => void isFollowing(userId).then(setFollowing)
    refresh()
    return onFollowsChange(refresh)
  }, [userId, isLoggedIn])

  const toggle = useCallback(() => {
    if (!isLoggedIn) {
      router.push(loginHref(pathname))
      return
    }
    const previous = following
    setFollowing(!previous)
    ;(previous ? unfollowUser : followUser)(userId)
      .then(setFollowing)
      .catch(() => setFollowing(previous))
  }, [userId, following, isLoggedIn, pathname, router])

  return { following, toggle }
}

export function useFollowingIds(): string[] | null {
  const [ids, setIds] = useState<string[] | null>(null)

  useEffect(() => {
    const refresh = () => void getFollowingIds().then(setIds)
    refresh()
    return onFollowsChange(refresh)
  }, [])

  return ids
}
