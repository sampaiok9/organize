import { NextResponse } from "next/server"
import { RivoxBrokerClient } from "@/lib/brokerClient"

export async function POST(request: Request) {
  try {
    const { email, senha } = await request.json()

    console.log("[v0] Verify credentials request:", { email })

    if (!email || !senha) {
      return NextResponse.json({ error: "Email e senha são obrigatórios" }, { status: 400 })
    }

    try {
      console.log("[v0] Attempting login with email:", email)

      const result = await RivoxBrokerClient.login(email, senha)

      console.log("[v0] Login response received:", {
        hasToken: !!result.access_token,
        hasUser: !!result.user,
        userId: result.user?.id,
      })

      const userId = result.user?.id
      console.log("[v0] Login successful, userId:", userId)

      const client = new RivoxBrokerClient(result.access_token, userId)
      const balanceData = await client.getBalance()

      const balance = balanceData.balance || 0
      console.log("[v0] User real balance:", balance)

      return NextResponse.json({
        exists: true,
        balance: balance,
        message: "Credenciais verificadas com sucesso",
      })
    } catch (error: any) {
      console.error("[v0] Login failed with error:", {
        message: error.message,
        stack: error.stack,
        name: error.name,
      })

      const errorMessage = error.message || String(error)
      if (
        errorMessage.includes("401") ||
        errorMessage.includes("Unauthorized") ||
        errorMessage.includes("Invalid credentials")
      ) {
        console.log("[v0] Error identified as invalid credentials")
        return NextResponse.json({
          exists: false,
          balance: 0,
          message: "Email ou senha incorretos",
        })
      }

      console.error("[v0] Unexpected error during login")
      return NextResponse.json({
        exists: false,
        balance: 0,
        message: "Erro ao verificar credenciais. Tente novamente.",
      })
    }
  } catch (error) {
    console.error("[v0] Error verifying credentials:", error)
    return NextResponse.json({ error: "Erro ao verificar credenciais" }, { status: 500 })
  }
}
