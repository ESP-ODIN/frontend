// Annuaire des personnes connues côté client (les créateurs du catalogue), chargé une seule fois.

"use client"

import { useEffect, useState } from "react"

import { collectCreators, type Creator } from "@/lib/agents/creator"
import type { Agent } from "@/lib/agents/types"

type People = {
  byId: Map<string, Creator>
  byUsername: Map<string, Creator>
  all: Creator[]
}

const EMPTY: People = { byId: new Map(), byUsername: new Map(), all: [] }

let request: Promise<People> | null = null

function loadPeople(): Promise<People> {
  request ??= fetch("/api/agents")
    .then((response) => (response.ok ? response.json() : { data: [] }))
    .then(({ data }: { data: Agent[] }) => {
      const all = collectCreators(data)
      return {
        all,
        byId: new Map(all.map((person) => [person.id, person])),
        byUsername: new Map(
          all.flatMap((person) =>
            person.username ? [[person.username.toLowerCase(), person]] : []
          )
        ),
      }
    })
    .catch(() => {
      request = null
      return EMPTY
    })
  return request
}

export function usePeople(): People {
  const [people, setPeople] = useState<People>(EMPTY)

  useEffect(() => {
    let cancelled = false
    loadPeople().then((value) => {
      if (!cancelled) setPeople(value)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return people
}
