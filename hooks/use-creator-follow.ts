// Suivi d'un créateur, avec mise à jour immédiate.

"use client"

import { useCallback, useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"

import {
  followCreator,
  isFollowingCreator,
  unfollowCreator,
} from "@/lib/api/catalog/follows"

export function useCreatorFollow(creatorId: string, isLoggedIn: boolean) {
  const router = useRouter()
  const pathname = usePathname()
  const [following, setFollowing] = useState(false)

  useEffect(() => {
    if (!isLoggedIn) return
    let cancelled = false
    isFollowingCreator(creatorId).then((value) => {
      if (!cancelled) setFollowing(value)
    })
    return () => {
      cancelled = true
    }
  }, [creatorId, isLoggedIn])

  const toggle = useCallback(() => {
    if (!isLoggedIn) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`)
      return
    }
    const previous = following
    setFollowing(!previous)
    ;(previous ? unfollowCreator : followCreator)(creatorId)
      .then(setFollowing)
      .catch(() => setFollowing(previous))
  }, [creatorId, following, isLoggedIn, pathname, router])

  return { following, toggle }
}
