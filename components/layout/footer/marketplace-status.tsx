// État de la marketplace dans le pied de page, lu sur GET /system/doctor-status.

import { getMarketplaceStatus } from "@/lib/api/catalog/agents"
import { cn } from "@/lib/utils"

export async function MarketplaceStatus() {
  const status = await getMarketplaceStatus()
  const details = [
    status.apiVersion && `API ${status.apiVersion}`,
    status.databaseLatencyMs !== undefined &&
      `database ${status.databaseLatencyMs} ms`,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <span
      className="inline-flex items-center gap-2"
      title={details || undefined}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          status.ok ? "fx-live-dot bg-primary" : "bg-destructive"
        )}
      />
      {status.ok ? "Marketplace operational" : "Marketplace unreachable"}
    </span>
  )
}
