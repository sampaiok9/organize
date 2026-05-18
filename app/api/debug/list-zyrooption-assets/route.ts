import { NextResponse } from "next/server"

export async function GET() {
  try {
    console.log("[v0] Fazendo login na ZyroOption...")

    // Login
    const loginResponse = await fetch("https://zyrooption.com/api/bot/auth", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: "sampak9@gmail.com",
        password: "teste123",
      }),
    })

    const loginData = await loginResponse.json()
    console.log("[v0] Login response:", loginData)

    if (!loginData.success || !loginData.access_token) {
      return NextResponse.json({
        error: "Falha ao fazer login",
        details: loginData,
      })
    }

    const token = loginData.access_token
    console.log("[v0] Login bem-sucedido! Token obtido.")

    // Buscar assets
    console.log("[v0] Buscando ativos...")
    const assetsResponse = await fetch("https://zyrooption.com/api/bot/assets", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    })

    const assetsData = await assetsResponse.json()
    console.log("[v0] Assets:", assetsData)

    // Formatar resposta
    const assets = assetsData.assets || assetsData
    const formattedAssets = Array.isArray(assets)
      ? assets.map((a) => ({
          symbol: a.symbol,
          payout: a.payout,
          is_active: a.is_active,
        }))
      : []

    return NextResponse.json({
      success: true,
      message: "Ativos da ZyroOption",
      total: formattedAssets.length,
      assets: formattedAssets,
    })
  } catch (error) {
    console.error("[v0] Erro:", error)
    return NextResponse.json(
      {
        error: "Erro ao conectar com ZyroOption",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}
