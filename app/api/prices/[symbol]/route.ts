import { type NextRequest, NextResponse } from "next/server"
// import { RivoxBrokerClient } from "@/lib/brokerClient" // Removed as Rivox API doesn't have a price endpoint

export async function GET(request: NextRequest, { params }: { params: Promise<{ symbol: string }> }) {
  // In a production app, you would fetch the latest candle from the history endpoint
  const { symbol } = await params

  const mockPrices: Record<string, any> = {
    BTCUSDT: { closePrice: 45000, price: 45000 },
    ETHUSDT: { closePrice: 2800, price: 2800 },
    XRPUSDT: { closePrice: 0.65, price: 0.65 },
    SOLUSDT: { closePrice: 95, price: 95 },
    ADAUSDT: { closePrice: 0.45, price: 0.45 },
  }

  const mockPrice = mockPrices[symbol] || { closePrice: 100, price: 100 }
  return NextResponse.json(mockPrice, {
    headers: {
      'Cache-Control': 'private, max-age=60, stale-while-revalidate=120'
    }
  })
}
