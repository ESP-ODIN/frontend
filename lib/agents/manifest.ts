// Permissions d'un agent lues depuis son manifest : format du formulaire de publication ou format de la CLI.

import type {
  AgentPermissions,
  FilesystemAccess,
  TerminalAccess,
} from "@/lib/agents/types"

const FILESYSTEM_ACCESS: FilesystemAccess[] = [
  "none",
  "read-only",
  "read-write",
]
const TERMINAL_ACCESS: TerminalAccess[] = ["none", "restricted", "full"]

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === "string")
}

function oneOf<T extends string>(value: unknown, options: T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback
}

// Format CLI : permissions = ["internet", "read_files", "write_files", "execute_code"], secrets dans requires.
function fromList(list: unknown[], env: string[]): AgentPermissions {
  const values = new Set(stringList(list).map((item) => item.toLowerCase()))
  return {
    network: values.has("internet") || values.has("network"),
    filesystem: values.has("write_files")
      ? "read-write"
      : values.has("read_files")
        ? "read-only"
        : "none",
    env,
    terminal: {
      access: values.has("execute_code") ? "full" : "none",
      commands: [],
    },
  }
}

// Format du formulaire : { network, filesystem, env, terminal: { access, commands } }.
function fromObject(
  value: Record<string, unknown>,
  env: string[]
): AgentPermissions {
  const terminal =
    value.terminal && typeof value.terminal === "object"
      ? (value.terminal as Record<string, unknown>)
      : {}
  const ownEnv = stringList(value.env)
  return {
    network: value.network === true,
    filesystem: oneOf(value.filesystem, FILESYSTEM_ACCESS, "none"),
    env: ownEnv.length > 0 ? ownEnv : env,
    terminal: {
      access: oneOf(terminal.access, TERMINAL_ACCESS, "none"),
      commands: stringList(terminal.commands),
    },
  }
}

export function toPermissions(
  raw: unknown,
  requires?: unknown
): AgentPermissions | null {
  const env = stringList(requires)
  if (Array.isArray(raw)) return fromList(raw, env)
  if (raw && typeof raw === "object")
    return fromObject(raw as Record<string, unknown>, env)
  return null
}

export function permissionsFromManifestJson(
  manifest: Record<string, unknown> | null | undefined
): AgentPermissions | null {
  if (!manifest) return null
  return toPermissions(manifest.permissions, manifest.requires)
}

export type TomlTables = Map<string, Map<string, unknown>>

const BASIC_ESCAPES: Record<string, string> = {
  b: "\b",
  t: "\t",
  n: "\n",
  f: "\f",
  r: "\r",
  '"': '"',
  "\\": "\\",
}

function unescapeBasic(text: string): string {
  return text.replace(
    /\\(u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|[btnfr"\\])/g,
    (_, escape: string) =>
      escape.length > 1
        ? String.fromCodePoint(parseInt(escape.slice(1), 16))
        : BASIC_ESCAPES[escape]
  )
}

// Retire un commentaire de fin de ligne, sans toucher aux # dans les chaînes.
function stripComment(value: string): string {
  let quote: string | null = null
  for (let i = 0; i < value.length; i++) {
    const char = value[i]
    if (quote) {
      if (char === "\\" && quote === '"') i++
      else if (char === quote) quote = null
    } else if (char === '"' || char === "'") quote = char
    else if (char === "#") return value.slice(0, i).trimEnd()
  }
  return value.trimEnd()
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value)
  } catch {
    return undefined
  }
}

// Tableau : les chaînes littérales ('…') deviennent des chaînes JSON, les autres restent telles quelles.
function parseTomlArray(value: string): unknown {
  let json = ""
  for (let i = 0; i < value.length; i++) {
    const char = value[i]
    if (char === '"') {
      let end = i + 1
      while (end < value.length && value[end] !== '"')
        end += value[end] === "\\" ? 2 : 1
      json += value.slice(i, end + 1)
      i = end
    } else if (char === "'") {
      const end = value.indexOf("'", i + 1)
      if (end === -1) return undefined
      json += JSON.stringify(value.slice(i + 1, end))
      i = end
    } else json += char
  }
  return parseJson(json.replace(/,\s*]$/, "]"))
}

function parseTomlValue(raw: string): unknown {
  const value = raw.trim()
  if (value.startsWith("'"))
    return value.length > 1 && value.endsWith("'")
      ? value.slice(1, -1)
      : undefined
  if (value.startsWith("[")) return parseTomlArray(value)
  return parseJson(value)
}

// Lecture minimale du TOML : tables, chaînes (multilignes comprises), nombres,
// booléens et tableaux, assez pour un manifest d'agent.
export function parseTomlTables(toml: string): TomlTables {
  const tables: TomlTables = new Map([["", new Map()]])
  let current = tables.get("")!
  const lines = toml.replace(/\r\n/g, "\n").split("\n")

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line || line.startsWith("#")) continue

    const header = line.match(/^\[([^\[\]]+)\]\s*(?:#.*)?$/)
    if (header) {
      const name = header[1].trim()
      current = tables.get(name) ?? new Map()
      tables.set(name, current)
      continue
    }

    const entry = line.match(/^([A-Za-z0-9_.-]+)\s*=\s*(.*)$/)
    if (!entry) continue
    const [, key, rest] = entry

    const delimiter = rest.startsWith('"""')
      ? '"""'
      : rest.startsWith("'''")
        ? "'''"
        : null
    if (delimiter) {
      let text = rest.slice(3)
      while (!text.includes(delimiter) && i + 1 < lines.length)
        text += `\n${lines[++i]}`
      text = text.slice(0, text.indexOf(delimiter)).replace(/^\n/, "")
      text = text.replace(/\n$/, "")
      current.set(key, delimiter === '"""' ? unescapeBasic(text) : text)
      continue
    }

    let value = stripComment(rest)
    if (value.startsWith("[")) {
      while (!value.endsWith("]") && i + 1 < lines.length) {
        const next = stripComment(lines[++i].trim())
        if (next) value += ` ${next}`
      }
    }
    current.set(key, parseTomlValue(value))
  }
  return tables
}

export function permissionsFromToml(
  toml: string | null | undefined
): AgentPermissions | null {
  if (!toml?.trim()) return null
  const tables = parseTomlTables(toml)
  const root = tables.get("")!
  const requires = root.get("requires")

  const list = root.get("permissions")
  if (Array.isArray(list)) return fromList(list, stringList(requires))

  const table = tables.get("permissions")
  if (!table) return null
  return fromObject(
    {
      ...Object.fromEntries(table),
      terminal: Object.fromEntries(tables.get("permissions.terminal") ?? []),
    },
    stringList(requires)
  )
}
