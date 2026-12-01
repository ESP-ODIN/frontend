// Bloc de code coloré avec son langage et un bouton copier.

"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"

import { highlightCode, type CodeToken } from "@/lib/format/highlight"
import { cn } from "@/lib/utils"
import { copyText } from "@/lib/clipboard"

const TOKEN_COLORS: Record<CodeToken["type"], string> = {
  plain: "",
  comment: "text-[#F6F1E6]/40 italic",
  string: "text-emerald-300",
  number: "text-amber-300",
  keyword: "text-[#ffb35c]",
}

type CodeBlockProps = {
  code: string
  language?: string
  className?: string
}

export function CodeBlock({ code, language, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    if (!(await copyText(code))) return
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className={cn("overflow-hidden rounded-xl bg-[#14110C]", className)}>
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-1.5">
        <span className="font-mono text-[11px] tracking-wider text-[#F6F1E6]/40 uppercase">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy the code"
          className="rounded-md p-1 text-[#F6F1E6]/50 transition-colors hover:bg-white/10 hover:text-[#F6F1E6]"
        >
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-[#F6F1E6]">
        <code>
          {highlightCode(code, language).map((token, i) => (
            <span key={i} className={TOKEN_COLORS[token.type]}>
              {token.value}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
