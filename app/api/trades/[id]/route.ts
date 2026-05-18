import { type NextRequest, NextResponse } from "next/server"
import { createRivoxBrokerClient } from "@/lib/brokerClient"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const apiToken = request.headers.get("api-token")
    const userId = request.headers.get("x-user-id")

    if (!apiToken) {
      return NextResponse.json({ error: "API token required" }, { status: 401 })
    }

    const rivoxClient = createRivoxBrokerClient(apiToken, userId || undefined)

    // Fetch all trades using the user ID
    const { data: trades } = await rivoxClient.getTrades(1, 100)

    // Find the specific trade by comparing IDs (convert params.id to number for comparison)
    const tradeId = Number.parseInt(params.id, 10)
    const trade = trades.find((t) => Number(t.id) === tradeId)

    if (!trade) {
      return NextResponse.json({ error: "Trade not found" }, { status: 404 })
    }

    return NextResponse.json(trade)
  } catch (error) {
    console.error("Trade API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
