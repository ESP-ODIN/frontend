// Mock : lecture du manifest d'un dépôt GitHub.

import { DEFAULT_README_FILE } from "@/lib/publish/constants"
import type { ScannedManifest } from "@/lib/publish/types"

type ManifestScanResult =
  | { found: true; scanned: ScannedManifest; warnings: string[] }
  | { found: false }

const FAKE_DELAY_MS = 700

export async function scanManifestFromRepo(
  repoUrl: string
): Promise<ManifestScanResult> {
  await new Promise((resolve) => setTimeout(resolve, FAKE_DELAY_MS))
  const normalized = repoUrl.trim().toLowerCase()

  if (normalized.includes("force-error"))
    throw new Error("A network error occurred. Please try again.")
  if (normalized.includes("no-manifest")) return { found: false }

  return {
    found: true,
    scanned: {
      package: {},
      run: {},
      permissions: {},
      terminal: {},
      readmeFile: DEFAULT_README_FILE,
    },
    warnings: [],
  }
}
