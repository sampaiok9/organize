import { NextResponse } from "next/server"
import { createRivoxBrokerClient } from "@/lib/brokerClient"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const symbol = searchParams.get("symbol")
  const from = searchParams.get("from")
  const to = searchParams.get("to")

  if (!symbol || !from || !to) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 })
  }

  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const token = authHeader.replace("Bearer ", "")

  try {
    const client = createRivoxBrokerClient(token)

    // crypto parameter: 0 for forex, 1 for crypto
    const isCrypto = symbol.includes("BTC") || symbol.includes("ETH") || symbol.includes("ADA") ? 1 : 0

    const history = await client.getHistory(symbol, isCrypto, Number(from), Number(to))

    console.log("[v0] History API response:", history)

    return NextResponse.json(history)
  } catch (error) {
    console.error("[v0] Error fetching history:", error)
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 })
  }
}
