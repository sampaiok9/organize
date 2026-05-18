import { NextResponse } from "next/server"

const BSPAY_API_URL = process.env.BSPAY_API_URL || "https://api.bspay.co/pix"
const BSPAY_CLIENT_ID = process.env.BSPAY_CLIENT_ID
const BSPAY_CLIENT_SECRET = process.env.BSPAY_CLIENT_SECRET

// Get BSPAY access token
async function getBspayToken(): Promise<string | null> {
  try {
    const response = await fetch(`${BSPAY_API_URL}/oauth/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: BSPAY_CLIENT_ID || "",
        client_secret: BSPAY_CLIENT_SECRET || "",
      }),
    })

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    return data.access_token
  } catch {
    return null
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const txId = searchParams.get("txId")

    if (!txId) {
      return NextResponse.json({ error: "Transaction ID é obrigatório" }, { status: 400 })
    }

    // Check credentials
    if (!BSPAY_CLIENT_ID || !BSPAY_CLIENT_SECRET) {
      return NextResponse.json({ error: "Credenciais não configuradas" }, { status: 500 })
    }

    // Get access token
    const accessToken = await getBspayToken()
    if (!accessToken) {
      return NextResponse.json({ error: "Erro de autenticação" }, { status: 500 })
    }

    // Check payment status
    const statusResponse = await fetch(`${BSPAY_API_URL}/qrcode/${txId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    })

    if (!statusResponse.ok) {
      return NextResponse.json({ error: "Erro ao consultar status" }, { status: 500 })
    }

    const statusData = await statusResponse.json()

    // Map BSPAY status to our status
    let status = "pending"
    if (statusData.status === "CONCLUIDA" || statusData.status === "PAGO" || statusData.pago) {
      status = "paid"
    } else if (statusData.status === "EXPIRADA" || statusData.status === "CANCELADA") {
      status = "expired"
    }

    return NextResponse.json({
      txId: txId,
      status: status,
      paidAt: statusData.dataPagamento || null,
      amount: statusData.valor || null,
    })
  } catch (error) {
    console.error("[BSPAY] Status error:", error)
    return NextResponse.json({ error: "Erro ao verificar status" }, { status: 500 })
  }
}
