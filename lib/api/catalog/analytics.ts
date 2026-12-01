// Mock : statistiques du dashboard créateur.

import type { Agent } from "@/lib/agents/types"
import { createRandom, hashString } from "@/lib/random"
import {
  HISTORY_DAYS,
  type AgentAnalytics,
  type CreatorDashboardData,
  type DailyActivity,
  type ReportedError,
} from "@/lib/dashboard/types"

const DAY_MS = 24 * 60 * 60 * 1000

function toDateKey(time: number): string {
  return new Date(time).toISOString().slice(0, 10)
}

function buildDaily(
  agent: Agent,
  random: () => number,
  today: number
): DailyActivity[] {
  const base = 8 + random() * 50
  const growth = 0.6 + random() * 1.4
  const errorRate = 0.004 + random() * 0.02
  const reviewRate = 0.01 + random() * 0.03
  const baseRating = 3.4 + random() * 1.4
  const publishedAt = agent.created_at ? Date.parse(agent.created_at) : 0

  return Array.from({ length: HISTORY_DAYS }, (_, i) => {
    const time = today - (HISTORY_DAYS - 1 - i) * DAY_MS
    if (time < publishedAt - DAY_MS)
      return {
        date: toDateKey(time),
        installs: 0,
        errors: 0,
        reviews: 0,
        stars: 0,
      }

    const progress = i / (HISTORY_DAYS - 1)
    const weekday = new Date(time).getUTCDay()
    const weekend = weekday === 0 || weekday === 6 ? 0.65 : 1
    const noise = 0.7 + random() * 0.6
    const spike = random() > 0.97 ? 1.8 + random() : 1
    const installs = Math.round(
      base * (1 + (growth - 1) * progress) * weekend * noise * spike
    )
    const errors = Math.round(installs * errorRate * (0.4 + random() * 1.6))
    const reviews = Math.round(installs * reviewRate * (0.5 + random()))
    const dayRating = Math.min(5, Math.max(1, baseRating + (random() - 0.5)))
    const stars = Math.round(reviews * dayRating)

    return { date: toDateKey(time), installs, errors, reviews, stars }
  })
}

const ERROR_SAMPLES = [
  { code: "E_TIMEOUT", message: "Run exceeded the 120s execution limit" },
  {
    code: "E_ENV_MISSING",
    message: "Required environment variable is not set",
  },
  {
    code: "E_NETWORK",
    message: "Outbound request blocked: network access is disabled",
  },
  { code: "E_FS_DENIED", message: "Write attempted on a read-only filesystem" },
  { code: "E_CMD_DENIED", message: "Terminal command not in the allowed list" },
  { code: "E_EXIT_1", message: "Entrypoint exited with status 1" },
  {
    code: "E_RATE_LIMIT",
    message: "Upstream API answered 429 Too Many Requests",
  },
]

function buildErrors(
  analytics: AgentAnalytics[],
  today: number
): ReportedError[] {
  return analytics.flatMap(({ agent, daily }) => {
    const random = createRandom(hashString(`${agent.id}:errors`))
    const totalErrors = daily.reduce((sum, day) => sum + day.errors, 0)
    if (totalErrors === 0) return []

    const count = 2 + Math.floor(random() * 3)
    return Array.from({ length: count }, (_, i) => {
      const sample = ERROR_SAMPLES[Math.floor(random() * ERROR_SAMPLES.length)]
      const daysAgo = Math.floor(random() * random() * 60)
      return {
        id: `${agent.id}-${i}`,
        agentId: agent.id,
        code: sample.code,
        message: sample.message,
        occurrences: 1 + Math.round(random() * totalErrors * 0.3),
        lastSeen: new Date(
          today - daysAgo * DAY_MS - Math.floor(random() * DAY_MS)
        ).toISOString(),
        status: daysAgo > 14 && random() > 0.3 ? "resolved" : "open",
      } satisfies ReportedError
    })
  })
}

export function getCreatorDashboard(
  agents: Agent[],
  now: number = Date.now()
): CreatorDashboardData {
  const today = Date.UTC(
    new Date(now).getUTCFullYear(),
    new Date(now).getUTCMonth(),
    new Date(now).getUTCDate()
  )

  const analytics = agents.map((agent) => {
    const random = createRandom(hashString(agent.id))
    return { agent, daily: buildDaily(agent, random, today) }
  })

  const errors = buildErrors(analytics, today).sort((a, b) =>
    b.lastSeen.localeCompare(a.lastSeen)
  )

  return { analytics, errors, generatedAt: now }
}
