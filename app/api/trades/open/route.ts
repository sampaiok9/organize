import { type NextRequest, NextResponse } from "next/server"
import { RivoxBrokerClient } from "@/lib/brokerClient"

export async function POST(request: NextRequest) {
  try {
    const apiToken = request.headers.get("api-token")
    const userId = request.headers.get("x-user-id")

    if (!apiToken) {
      return NextResponse.json({ error: "API token required" }, { status: 401 })
    }

    let body
    try {
      body = await request.json()
    } catch (parseError) {
      console.error("[v0] Failed to parse request body:", parseError)
      return NextResponse.json({ error: "Invalid JSON in request body" }, { status: 400 })
    }

    const { symbol, direction, amount, closeType, isDemo } = body

    if (!symbol || !direction || !amount) {
      return NextResponse.json({ error: "Missing required fields: symbol, direction, amount" }, { status: 400 })
    }

    const numericAmount = Number(amount)
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: "Invalid amount value" }, { status: 400 })
    }

    const rivoxClient = new RivoxBrokerClient(apiToken, userId || undefined)

    const timeComutacao = closeType ? Number.parseInt(closeType.split(":")[0]) : 1

    let tradeResult
    try {
      tradeResult = await rivoxClient.openTrade({
        symbol,
        direction: direction.toUpperCase() as "BUY" | "SELL",
        amount: numericAmount,
        duration_seconds: timeComutacao * 60,
      })
      console.log("[v0] Trade opened successfully")
    } catch (tradeError) {
      const errorMessage = tradeError instanceof Error ? tradeError.message : "Failed to open trade"
      console.error("[v0] Trade creation failed:", errorMessage)

      if (errorMessage.includes("Insufficient balance") || errorMessage.includes("saldo insuficiente")) {
        return NextResponse.json({ error: "Saldo insuficiente" }, { status: 400 })
      }

      if (errorMessage.includes("Load failed") || errorMessage.includes("fetch failed")) {
        return NextResponse.json({ error: "Erro de conexão com a corretora. Tente novamente." }, { status: 503 })
      }

      // Handle 403 Forbidden - usually means token is invalid or account is restricted
      if (errorMessage.includes("403") || errorMessage.includes("Forbidden")) {
        console.error("[v0] 403 Forbidden error - token may be invalid or account restricted")
        return NextResponse.json({ 
          error: "Acesso negado. Seu token pode ter expirado ou sua conta está restrita. Por favor, faça login novamente.",
          code: "FORBIDDEN"
        }, { status: 403 })
      }

      // Handle 401 Unauthorized
      if (errorMessage.includes("401") || errorMessage.includes("Unauthorized")) {
        console.error("[v0] 401 Unauthorized error - token is invalid")
        return NextResponse.json({ 
          error: "Token inválido ou expirado. Por favor, faça login novamente.",
          code: "UNAUTHORIZED"
        }, { status: 401 })
      }

      // Handle 500 Server Error - this means the Rivox API is having issues
      if (errorMessage.includes("500") || errorMessage.includes("Internal")) {
        console.error("[v0] 500 Server Error from Rivox API - backend issue")
        return NextResponse.json({ 
          error: "O servidor da corretora está temporariamente indisponível. Por favor, tente novamente em alguns instantes.",
          code: "SERVER_ERROR",
          details: "A corretora pode estar em manutenção ou com problemas técnicos."
        }, { status: 503 })
      }

      // Generic error - provide user-friendly message
      console.error("[v0] Generic error opening trade:", errorMessage)
      return NextResponse.json({ 
        error: "Erro ao criar operação. Tente novamente.",
        details: errorMessage,
        help: "Se o erro persistir, verifique se sua conta está ativa e se há saldo disponível." 
      }, { status: 500 })
    }

    const tradeId = tradeResult.trade?.id || tradeResult.id || String(Date.now())

    return NextResponse.json({
      id: tradeId,
      symbol,
      direction,
      amount: numericAmount,
      status: "PENDING",
      openTime: new Date().toISOString(),
      ...tradeResult.trade,
      new_balance: tradeResult.new_balance,
    })
  } catch (error) {
    console.error("[v0] Open trade API error:", error)
    const errorMessage = error instanceof Error ? error.message : "Internal server error"

    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
