// Nombre de créateurs que je suis.

"use client"

import { useEffect, useState } from "react"

import { getFollowedCreatorIds } from "@/lib/api/catalog/follows"

export function FollowingCount() {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    getFollowedCreatorIds().then((ids) => setCount(ids.length))
  }, [])

  return <>{count ?? "·"}</>
}
