import { type NextRequest, NextResponse } from "next/server"
import { createRivoxBrokerClient } from "@/lib/brokerClient"

export async function GET(request: NextRequest) {
  try {
    const apiToken = request.headers.get("api-token")
    const userId = request.headers.get("x-user-id") || undefined

    if (!apiToken) {
      return NextResponse.json({ error: "API token required" }, { status: 401 })
    }

    const client = createRivoxBrokerClient(apiToken, userId)

    // Fetch wallets from Rivox API
    const wallets = await client.getWallets()

    return NextResponse.json(wallets, {
      headers: {
        'Cache-Control': 'private, max-age=60, stale-while-revalidate=120'
      }
    })
  } catch (error) {
    console.error("Wallets API error:", error)

    // Handle 401/403 errors specifically
    if (error instanceof Error && error.message.includes("401")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes("403")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
