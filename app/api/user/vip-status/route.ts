import { type NextRequest, NextResponse } from "next/server"
import { createRivoxBrokerClient } from "@/lib/brokerClient"

const VIP_MINIMUM_BALANCE = 300 // R$ 300

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("api-token")
    const userId = request.headers.get("x-user-id")

    if (!token) {
      return NextResponse.json({ isVip: false, balance: 0, error: "No token provided" }, { status: 401 })
    }

    const rivoxClient = createRivoxBrokerClient(token, userId || undefined)

    try {
      const wallets = await rivoxClient.getWallets()
      const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0)

      const isVip = totalBalance >= VIP_MINIMUM_BALANCE

      console.log("[v0] VIP Status check - Balance:", totalBalance, "Is VIP:", isVip)

      return NextResponse.json(
        {
          isVip,
          balance: totalBalance,
          minimumRequired: VIP_MINIMUM_BALANCE,
        },
        {
          headers: {
            'Cache-Control': 'private, max-age=60, stale-while-revalidate=120'
          }
        }
      )
    } catch (error) {
      console.error("[v0] Error fetching balance for VIP check:", error)
      // If we can't verify balance, treat as Free user
      return NextResponse.json(
        {
          isVip: false,
          balance: 0,
          error: "Could not verify balance",
          minimumRequired: VIP_MINIMUM_BALANCE,
        },
        {
          headers: {
            'Cache-Control': 'private, max-age=60, stale-while-revalidate=120'
          }
        }
      )
    }
  } catch (error) {
    console.error("[v0] Error in VIP status check:", error)
    return NextResponse.json({ isVip: false, balance: 0, error: "Internal error" }, { status: 500 })
  }
}
