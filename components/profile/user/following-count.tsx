"use client"

import { useEffect, useState } from "react"

import { getFollowedCreators } from "@/lib/api/creator-follows"

/** Nombre de personnes suivies par le compte connecté (follows gardés dans ce navigateur). */
export function FollowingCount() {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    getFollowedCreators().then((follows) =>
      setCount(Object.keys(follows).length)
    )
  }, [])

  return <>{count ?? "·"}</>
}
