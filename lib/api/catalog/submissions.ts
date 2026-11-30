// Mock : publications en cours de revue.

import type { AgentType } from "@/lib/agents/types"
import { readMock, writeMock } from "@/lib/api/mock-storage"

const STORAGE_KEY = "odin:publish-submissions:v1"

export type SubmissionStatus = "in_review" | "published" | "rejected"

export type Submission = {
  id: string
  name: string
  version: string
  type: AgentType
  category: string
  runtime: string
  submittedAt: string
  status: SubmissionStatus
}

function readAll(): Submission[] {
  return readMock<Submission[]>(STORAGE_KEY, [])
}

export function listSubmissions(): Submission[] {
  return readAll().sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
}

export function addSubmission(
  input: Omit<Submission, "id" | "submittedAt" | "status">
): Submission {
  const submission: Submission = {
    ...input,
    id: `${input.name}@${input.version}`,
    submittedAt: new Date().toISOString(),
    status: "in_review",
  }
  const others = readAll().filter(
    (item) => item.name.toLowerCase() !== input.name.toLowerCase()
  )
  writeMock(STORAGE_KEY, [submission, ...others])
  return submission
}

export function withdrawSubmission(id: string) {
  writeMock(
    STORAGE_KEY,
    readAll().filter((item) => item.id !== id)
  )
}
