import { type NextRequest, NextResponse } from "next/server"
import { createRivoxBrokerClient } from "@/lib/brokerClient"

export async function GET(request: NextRequest) {
  try {
    const apiToken = request.headers.get("api-token")
    const userId = request.headers.get("x-user-id")

    if (!apiToken) {
      return NextResponse.json({ error: "API token required" }, { status: 401 })
    }

    // Get tradeId from query params
    const { searchParams } = new URL(request.url)
    const tradeId = searchParams.get("tradeId")

    if (!tradeId) {
      return NextResponse.json({ error: "tradeId is required" }, { status: 400 })
    }

    const rivoxClient = createRivoxBrokerClient(apiToken, userId || undefined)

    try {
      const trade = await rivoxClient.getTradeById(tradeId)
      console.log("[v0] Trade consulted via GET:", tradeId, trade)

      const isPending = trade.result === null || trade.result === "pending"

      return NextResponse.json({
        id: trade.id,
        symbol: trade.symbol,
        direction: trade.direction,
        amount: trade.stake,
        status: isPending ? "PENDING" : "COMPLETED",
        result: !isPending ? (trade.result === "win" ? "WIN" : trade.result === "loss" ? "LOSS" : "DRAW") : null,
        pnl: trade.profit || 0,
        openPrice: trade.entry_price,
        closePrice: trade.exit_price,
        openTime: trade.created_at,
        closeTime: trade.closed_at,
      }, {
        headers: {
          'Cache-Control': 'private, max-age=30, stale-while-revalidate=60'
        }
      })
    } catch (directError) {
      console.log("[v0] Direct fetch failed, trying list search:", directError)

      // Fallback: Search in trades list
      const tradesResponse = await rivoxClient.getTrades("all", 50)
      const trade = tradesResponse.trades.find((t: any) => t.id === tradeId || String(t.id) === String(tradeId))

      if (!trade) {
        return NextResponse.json({ error: "Trade not found" }, { status: 404 })
      }

      const isPending = trade.result === null || trade.result === "pending"

      return NextResponse.json({
        id: trade.id,
        symbol: trade.symbol,
        direction: trade.direction,
        amount: trade.stake,
        status: isPending ? "PENDING" : "COMPLETED",
        result: !isPending ? (trade.result === "win" ? "WIN" : trade.result === "loss" ? "LOSS" : "DRAW") : null,
        pnl: trade.profit || 0,
        openPrice: trade.entry_price,
        closePrice: trade.exit_price,
        openTime: trade.created_at,
        closeTime: trade.closed_at,
      }, {
        headers: {
          'Cache-Control': 'private, max-age=30, stale-while-revalidate=60'
        }
      })
    }
  } catch (error) {
    console.error("[v0] Error in GET consult:", error)
    return NextResponse.json({ error: "Failed to consult operation" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const apiToken = request.headers.get("api-token")
    const userId = request.headers.get("x-user-id")

    if (!apiToken) {
      return NextResponse.json({ error: "API token required" }, { status: 401 })
    }

    const body = await request.json()
    const { betId } = body

    if (!betId) {
      return NextResponse.json({ error: "betId is required" }, { status: 400 })
    }

    const rivoxClient = createRivoxBrokerClient(apiToken, userId || undefined)

    try {
      const trade = await rivoxClient.getTradeById(betId)
      console.log("[v0] Trade found directly:", betId, trade)

      const isPending = trade.result === null || trade.result === "pending"

      // Calculate pnl with fallback to stake-based calculation when API returns 0/null
      let pnl = 0
      if (!isPending) {
        const apiProfit = trade.profit !== undefined && trade.profit !== null ? Number(trade.profit) : null
        if (apiProfit !== null && apiProfit !== 0) {
          pnl = apiProfit
        } else if (trade.result === "loss") {
          pnl = -Number(trade.stake || 0)
        } else if (trade.result === "win") {
          pnl = Number(trade.stake || 0) * Number(trade.payout_percentage || 0.87)
        }
      }

      // Map trade to expected format
      return NextResponse.json({
        id: trade.id,
        symbol: trade.symbol,
        direction: trade.direction,
        amount: trade.stake,
        stake: trade.stake,
        status: isPending ? "PENDING" : "COMPLETED",
        result: !isPending ? (trade.result === "win" ? "WIN" : trade.result === "loss" ? "LOSS" : "DRAW") : null,
        pnl,
        profit: pnl,
        payout_percentage: trade.payout_percentage,
        openPrice: trade.entry_price,
        closePrice: trade.exit_price,
        openTime: trade.created_at,
        closeTime: trade.closed_at,
      }, {
        headers: {
          'Cache-Control': 'private, max-age=30, stale-while-revalidate=60'
        }
      })
    } catch (directError) {
      console.log("[v0] Direct fetch failed, trying list search:", directError)
    }

    // Fallback: Buscar todos os trades e filtrar pelo ID específico
    const tradesResponse = await rivoxClient.getTrades("all", 50)
    const trade = tradesResponse.trades.find((t: any) => t.id === betId || String(t.id) === String(betId))

    if (!trade) {
      console.log("[v0] Trade", betId, "não encontrado na lista de trades")
      return NextResponse.json({ error: "Trade not found" }, { status: 404 })
    }

    console.log("[v0] Trade found in list:", betId, trade)

    const isPending = trade.result === null || trade.result === "pending"

    // Calculate pnl with fallback to stake-based calculation
    let pnl = 0
    if (!isPending) {
      const apiProfit = trade.profit !== undefined && trade.profit !== null ? Number(trade.profit) : null
      if (apiProfit !== null && apiProfit !== 0) {
        pnl = apiProfit
      } else if (trade.result === "loss") {
        pnl = -Number(trade.stake || 0)
      } else if (trade.result === "win") {
        pnl = Number(trade.stake || 0) * Number(trade.payout_percentage || 0.87)
      }
    }

    // Map trade to expected format
    return NextResponse.json({
      id: trade.id,
      symbol: trade.symbol,
      direction: trade.direction,
      amount: trade.stake,
      stake: trade.stake,
      status: isPending ? "PENDING" : "COMPLETED",
      result: !isPending ? (trade.result === "win" ? "WIN" : trade.result === "loss" ? "LOSS" : "DRAW") : null,
      pnl,
      profit: pnl,
      payout_percentage: trade.payout_percentage,
      openPrice: trade.entry_price,
      closePrice: trade.exit_price,
      openTime: trade.created_at,
      closeTime: trade.closed_at,
    }, {
      headers: {
        'Cache-Control': 'private, max-age=30, stale-while-revalidate=60'
      }
    })
  } catch (error) {
    console.error("[v0] Erro na consulta direta:", error)
    return NextResponse.json({ error: "Failed to consult operation" }, { status: 500 })
  }
}
