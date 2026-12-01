// Bouton qui affiche le manifest.toml de la dernière version d'un agent.

"use client"

import { useState } from "react"
import { FileCode2 } from "lucide-react"

import { CodeBlock } from "@/components/shared/code-block"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

type ManifestDialogProps = {
  manifest: string
  version: string
}

export function ManifestDialog({ manifest, version }: ManifestDialogProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="w-full rounded-lg"
        onClick={() => setOpen(true)}
      >
        <FileCode2 /> View manifest.toml
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-4 sm:max-w-2xl">
          <DialogTitle>manifest.toml · v{version}</DialogTitle>
          <CodeBlock
            code={manifest}
            language="toml"
            className="max-h-[60vh] overflow-y-auto"
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
