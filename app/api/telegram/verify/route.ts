import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const token = process.env.TELEGRAM_BOT_TOKEN

    if (!token) {
      return NextResponse.json({
        success: false,
        message: "TELEGRAM_BOT_TOKEN não encontrado",
      })
    }

    // Verify token format (should start with numbers, contain colon, and have the right length)
    const tokenPattern = /^\d+:[A-Za-z0-9_-]+$/
    const isValidFormat = tokenPattern.test(token)

    if (!isValidFormat) {
      return NextResponse.json({
        success: false,
        message: "TELEGRAM_BOT_TOKEN tem formato inválido",
      })
    }

    // Show only first 10 characters for security
    const maskedToken = token.substring(0, 10) + "..." + token.substring(token.length - 4)

    return NextResponse.json({
      success: true,
      message: "TELEGRAM_BOT_TOKEN configurado corretamente",
      tokenPreview: maskedToken,
      tokenLength: token.length,
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "Erro ao verificar token",
      error: error instanceof Error ? error.message : "Erro desconhecido",
    })
  }
}
