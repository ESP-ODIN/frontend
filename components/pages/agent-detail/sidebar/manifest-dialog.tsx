// Bouton qui affiche le manifest de la dernière version d'un agent (TOML, ou JSON tel que stocké par l'API).

"use client"

import { useState } from "react"
import { FileCode2 } from "lucide-react"

import { CodeBlock } from "@/components/shared/display/code-block"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

type ManifestDialogProps = {
  manifest: string
  language: "toml" | "json"
  version: string
}

export function ManifestDialog({
  manifest,
  language,
  version,
}: ManifestDialogProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="w-full rounded-lg"
        onClick={() => setOpen(true)}
      >
        <FileCode2 /> View manifest
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-4 sm:max-w-2xl">
          <DialogTitle>
            manifest.{language} · v{version}
          </DialogTitle>
          <CodeBlock
            code={manifest}
            language={language}
            className="max-h-[60vh] overflow-y-auto"
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
