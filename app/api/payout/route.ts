import { type NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const PAYOUT_CACHE = new Map<string, { payout: number; timestamp: number }>()
const CACHE_DURATION = 15000 // 15 seconds

const ASSET_PAYOUTS: Record<string, number> = {
  BTCUSDT: 0.82,
  ETHUSDT: 0.8,
  ADAUSDT: 0.75,
  EURUSD: 0.82,
  GBPUSD: 0.8,
  OTC: 0.75,
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const asset = searchParams.get("asset") || "BTCUSDT"

  // Check cache
  const cached = PAYOUT_CACHE.get(asset)
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return NextResponse.json({
      asset,
      payout: cached.payout,
      ts: cached.timestamp,
    })
  }

  // Get payout (simulate API call)
  const payout = ASSET_PAYOUTS[asset] || 0.75

  // Cache result
  PAYOUT_CACHE.set(asset, { payout, timestamp: Date.now() })

  return NextResponse.json({
    asset,
    payout,
    ts: Date.now(),
  })
}
