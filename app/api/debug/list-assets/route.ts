import { NextResponse } from "next/server"

// Endpoint de debug para listar todos os ativos disponíveis na corretora.
// Acesse: /api/debug/list-assets?token=SEU_TOKEN
export async function GET(request: Request) {
  const url = new URL(request.url)
  const token = url.searchParams.get("token") || request.headers.get("authorization")?.replace("Bearer ", "")

  if (!token) {
    return NextResponse.json({ error: "Token não fornecido" }, { status: 400 })
  }

  const endpoints = [
    "https://zyrooption.com/api/bot/assets",
    "https://zyrooption.com/api/assets",
    "https://zyrooption.com/api/markets",
    "https://zyrooption.com/api/v1/assets",
  ]

  const results: Record<string, any> = {}

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      })
      const text = await response.text()
      let parsed: any = text
      try {
        parsed = JSON.parse(text)
      } catch {}
      results[endpoint] = {
        status: response.status,
        ok: response.ok,
        body: parsed,
      }
    } catch (err: any) {
      results[endpoint] = { error: err?.message || String(err) }
    }
  }

  return NextResponse.json(results, { status: 200 })
}
