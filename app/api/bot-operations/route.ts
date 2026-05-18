import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { createRivoxBrokerClient } from "@/lib/brokerClient"

interface BotOperation {
  id: string
  timestamp: string
  symbol: string
  type: "buy" | "sell"
  amount: number
  price: number
  profit: number
  status: "completed" | "pending" | "failed"
}

export async function GET(request: NextRequest) {
  try {
    console.log("[v0] Fetching bot operations from Rivox API...")

    const apiToken = request.headers.get("api-token")

    if (!apiToken) {
      console.error("[v0] No API token provided in request headers")
      return NextResponse.json([])
    }

    const rivoxClient = createRivoxBrokerClient(apiToken)
    const data = await rivoxClient.getTrades(1, 50)

    console.log("[v0] Rivox API response:", data)

    const tradesArray = data.data || []

    const operations: BotOperation[] = tradesArray.map((trade: any) => ({
      id: trade.id || `trade_${Date.now()}_${Math.random()}`,
      timestamp: trade.createdAt || trade.startTime || new Date().toISOString(),
      symbol: trade.symbol || "BTCUSDT",
      type: trade.type?.toLowerCase() === "up" ? "buy" : "sell",
      amount: Number.parseFloat(trade.valor || trade.amount || "0"),
      price: Number.parseFloat(trade.apostaPrice || trade.openPrice || "0"),
      profit: Number.parseFloat(trade.retorno || trade.pnl || "0"),
      status: trade.status === "win" ? "completed" : trade.status === "loss" ? "completed" : "pending",
    }))

    console.log(`[v0] Processed ${operations.length} bot operations`)
    return NextResponse.json(operations)
  } catch (error) {
    console.error("[v0] Error fetching bot operations:", error)
    return NextResponse.json([])
  }
}
