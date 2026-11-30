// GET /api/agents : catalogue pour la recherche ⌘K côté client.

import { getMarketplaceAgents } from "@/lib/api/catalog/agents"

export async function GET() {
  const agents = await getMarketplaceAgents()
  return Response.json({ data: agents })
}
