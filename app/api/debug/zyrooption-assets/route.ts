import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token") || 
                  request.headers.get("Authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json(
        {
          error: "Token é obrigatório",
          instruction: "Acesse: /api/debug/zyrooption-assets?token=SEU_TOKEN_AQUI",
        },
        { status: 400 }
      )
    }

    console.log("[v0] Fetching assets from ZyroOption API with token...")
    
    const response = await fetch("https://zyrooption.com/api/bot/assets", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      cache: "no-store",
    })

    console.log("[v0] ZyroOption API response status:", response.status)
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error("[v0] ZyroOption API error:", errorText)
      return NextResponse.json(
        { error: `API retornou ${response.status}`, details: errorText },
        { status: response.status }
      )
    }

    const data = await response.json()
    console.log("[v0] Assets from ZyroOption:", JSON.stringify(data, null, 2))

    return NextResponse.json({
      success: true,
      message: "Ativos disponíveis na ZyroOption",
      assets: data.assets || data,
      total: data?.assets?.length || Object.keys(data).length,
    })
  } catch (error) {
    console.error("[v0] Erro ao buscar assets:", error)
    return NextResponse.json(
      {
        error: "Erro ao conectar com ZyroOption",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}
