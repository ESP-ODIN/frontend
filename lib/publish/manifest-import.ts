// Lecture du manifest d'un dépôt (odin.toml ou manifest.toml, format CLI ou format du formulaire) pour préremplir la publication.

import { categories, type CategoryId } from "@/lib/agents/categories"
import { parseTomlTables, permissionsFromToml } from "@/lib/agents/manifest"
import type { AgentType } from "@/lib/agents/types"
import {
  AGENT_TYPE_OPTIONS,
  DEFAULT_README_FILE,
  MAX_TAGS,
} from "@/lib/publish/constants"
import type { RuntimeId, ScannedManifest } from "@/lib/publish/types"
import { isPackageNameFormatValid } from "@/lib/publish/validation"

// Fichiers cherchés dans le dossier de l'agent, dans l'ordre de la CLI.
export const MANIFEST_FILES = ["odin.toml", "manifest.toml"]

const MAX_DESCRIPTION_LENGTH = 120

const RUNTIME_ALIASES: Record<string, RuntimeId> = {
  python: "python3",
  python3: "python3",
  py: "python3",
  node: "node",
  nodejs: "node",
  javascript: "node",
  typescript: "node",
  js: "node",
  ts: "node",
  binary: "binary",
  go: "binary",
  rust: "binary",
  docker: "docker",
}

// Format CLI : entrypoint = "python agent.py --flag" ; on sépare l'interpréteur du fichier lancé.
const INTERPRETERS = new Set([
  "python",
  "python3",
  "node",
  "bun",
  "deno",
  "tsx",
  "ts-node",
])

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined
}

function textList(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
}

export function readManifest(toml: string): {
  scanned: ScannedManifest
  warnings: string[]
} {
  const tables = parseTomlTables(toml)
  const root = tables.get("")!
  const pkg = tables.get("package") ?? root
  const run = tables.get("run")
  const warnings: string[] = []
  const scanned: ScannedManifest = {
    package: {},
    run: {},
    permissions: {},
    terminal: {},
    readmeFile: text(pkg.get("readme")) ?? DEFAULT_README_FILE,
  }

  const name = text(pkg.get("name"))?.toLowerCase()
  if (name) {
    scanned.package.name = name
    if (!isPackageNameFormatValid(name))
      warnings.push(
        `"${name}" isn't a valid package name: change it in the Package step.`
      )
  }

  const version = text(pkg.get("version"))?.replace(/^v/i, "")
  if (version) scanned.package.version = version

  const description = text(pkg.get("description"))
  if (description) {
    scanned.package.description = description
    if (description.length > MAX_DESCRIPTION_LENGTH)
      warnings.push(
        `The description is longer than ${MAX_DESCRIPTION_LENGTH} characters: shorten it in the Package step.`
      )
  }

  const type = text(pkg.get("type"))
  if (type && AGENT_TYPE_OPTIONS.some((option) => option.id === type))
    scanned.package.type = type as AgentType
  else if (type)
    warnings.push(`Unknown agent type "${type}": pick one in the Package step.`)

  const category = text(pkg.get("category"))
  if (category && categories.some((option) => option.slug === category))
    scanned.package.category = category as CategoryId
  else if (category)
    warnings.push(
      `Unknown category "${category}": pick one in the Package step.`
    )

  const tags = textList(pkg.get("tags"))
  if (tags) {
    scanned.package.tags = tags.slice(0, MAX_TAGS)
    if (tags.length > MAX_TAGS)
      warnings.push(`Only the first ${MAX_TAGS} tags were kept.`)
  }

  const changelog = text(pkg.get("changelog"))
  if (changelog) scanned.package.changelog = changelog

  let runtime =
    text(run?.get("runtime")) ??
    text(root.get("language")) ??
    text(root.get("runtime"))
  let entrypoint = text(run?.get("entrypoint") ?? root.get("entrypoint"))
  let args = textList(run?.get("args"))
  if (entrypoint && !run) {
    const [command, ...rest] = entrypoint.split(/\s+/)
    if (INTERPRETERS.has(command.toLowerCase()) && rest.length > 0) {
      runtime ??= command
      entrypoint = rest[0]
      args = rest.slice(1)
    }
  }
  if (!runtime && tables.has("docker")) runtime = "docker"

  if (runtime && RUNTIME_ALIASES[runtime.toLowerCase()])
    scanned.run.runtime = RUNTIME_ALIASES[runtime.toLowerCase()]
  else if (runtime)
    warnings.push(
      `The "${runtime}" runtime isn't supported: pick one in the Run step.`
    )
  if (entrypoint) scanned.run.entrypoint = entrypoint
  if (args) scanned.run.args = args

  const permissions = permissionsFromToml(toml)
  if (permissions) {
    const { terminal, ...rest } = permissions
    scanned.permissions = rest
    scanned.terminal = terminal
  } else {
    const env = textList(root.get("requires"))
    if (env) scanned.permissions = { env }
    warnings.push(
      "The manifest declares no permissions: check them in the Permissions step."
    )
  }

  return { scanned, warnings }
}
