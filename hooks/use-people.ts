// Annuaire des personnes connues côté client (les créateurs du catalogue).

"use client"

import { useMemo } from "react"

import { collectCreators, type Creator } from "@/lib/agents/creator"
import { useCatalog } from "@/hooks/use-catalog"

type People = {
  byId: Map<string, Creator>
  byUsername: Map<string, Creator>
  all: Creator[]
}

export function usePeople(): People {
  const catalog = useCatalog()

  return useMemo(() => {
    const all = collectCreators(catalog ?? [])
    return {
      all,
      byId: new Map(all.map((person) => [person.id, person])),
      byUsername: new Map(
        all.flatMap((person) =>
          person.username ? [[person.username.toLowerCase(), person]] : []
        )
      ),
    }
  }, [catalog])
}
