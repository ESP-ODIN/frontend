// Écran d'erreur des pages de l'application.

"use client"

import { ErrorScreen } from "@/components/shared/status/error-screen"

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  return <ErrorScreen error={error} retry={retry} />
}
