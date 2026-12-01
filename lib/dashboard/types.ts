// Types du dashboard créateur.

import type { Agent } from "@/lib/agents/types"

export type DailyActivity = {
  date: string
  installs: number
  errors: number
  likes: number
  dislikes: number
}

export type DailyMetric = "installs" | "errors" | "likes" | "dislikes"

export type AgentAnalytics = {
  agent: Agent
  daily: DailyActivity[]
}

export type ErrorStatus = "open" | "resolved"

export type ReportedError = {
  id: string
  agentId: string
  code: string
  message: string
  occurrences: number
  lastSeen: string
  status: ErrorStatus
}

export type CreatorDashboardData = {
  analytics: AgentAnalytics[]
  errors: ReportedError[]
  generatedAt: number
}

export const RANGE_OPTIONS = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
] as const

export type RangeDays = (typeof RANGE_OPTIONS)[number]["days"]

export const HISTORY_DAYS = 180
