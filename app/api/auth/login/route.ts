import { type NextRequest, NextResponse } from "next/server"
import { RivoxBrokerClient } from "@/lib/brokerClient"

/**
 * Login endpoint for new Supabase API
 * Accepts email and password, returns access_token and refresh_token
 */
export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    console.log("[v0] Login attempt for email:", email)

    const loginResponse = await RivoxBrokerClient.login(email, password)

    console.log("[v0] Login successful, token received")

    const response = NextResponse.json({
      success: true,
      access_token: loginResponse.access_token,
      refresh_token: loginResponse.refresh_token,
      expires_in: loginResponse.expires_in,
      user: loginResponse.user,
    })

    return response
  } catch (error) {
    console.error("[v0] Login error:", error)

    if (error instanceof Error) {
      // Handle rate limit (429)
      if (error.message.includes("429")) {
        const errorMatch = error.message.match(/\{.*\}/)
        if (errorMatch) {
          try {
            const apiError = JSON.parse(errorMatch[0])
            return NextResponse.json(
              {
                error: apiError.error || "Muitas tentativas de login. Tente novamente em alguns minutos.",
                retry_after: apiError.retry_after || 300,
              },
              { status: 429 },
            )
          } catch {
            // Failed to parse, use default message
          }
        }
        return NextResponse.json(
          { error: "Muitas tentativas de login. Aguarde 5 minutos antes de tentar novamente.", retry_after: 300 },
          { status: 429 },
        )
      }
      if (error.message.includes("401")) {
        // Extract API error message if available
        const errorMatch = error.message.match(/\{.*\}/)
        if (errorMatch) {
          try {
            const apiError = JSON.parse(errorMatch[0])
            return NextResponse.json(
              {
                error: apiError.error || "Email ou senha incorretos",
                attempts_remaining: apiError.attempts_remaining,
              },
              { status: 401 },
            )
          } catch {
            // Failed to parse, use default message
          }
        }
        return NextResponse.json(
          { error: "Email ou senha incorretos. Verifique suas credenciais e tente novamente." },
          { status: 401 },
        )
      }
      if (error.message.includes("Network")) {
        return NextResponse.json({ error: "Erro de conexão com a corretora. Tente novamente." }, { status: 503 })
      }
    }

    return NextResponse.json(
      { error: `Erro ao fazer login: ${error instanceof Error ? error.message : "Erro desconhecido"}` },
      { status: 500 },
    )
  }
}
