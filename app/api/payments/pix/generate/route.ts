import { NextResponse } from "next/server"

// BSPAY API Configuration
const BSPAY_API_URL = process.env.BSPAY_API_URL || "https://api.bspay.co/pix"
const BSPAY_CLIENT_ID = process.env.BSPAY_CLIENT_ID
const BSPAY_CLIENT_SECRET = process.env.BSPAY_CLIENT_SECRET

// Product configurations
const PRODUCTS = {
  "safety-pro": {
    name: "Safety Pro",
    price: 97.0, // Ajuste o valor conforme necessário
    description: "Módulo Safety Pro - Acesso Vitalício",
  },
  copytrader: {
    name: "Copy Trader Pro",
    price: 197.0, // Ajuste o valor conforme necessário
    description: "Copy Trader Pro - Acesso Vitalício",
  },
}

// Generate unique transaction ID
function generateTxId(): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 10)
  return `AXE${timestamp}${random}`.toUpperCase()
}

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
      console.error("[BSPAY] Token error:", await response.text())
      return null
    }

    const data = await response.json()
    return data.access_token
  } catch (error) {
    console.error("[BSPAY] Token error:", error)
    return null
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { productId, customerName, customerEmail, customerCpf } = body

    // Validate product
    const product = PRODUCTS[productId as keyof typeof PRODUCTS]
    if (!product) {
      return NextResponse.json({ error: "Produto não encontrado" }, { status: 400 })
    }

    // Validate required fields
    if (!customerName || !customerEmail) {
      return NextResponse.json({ error: "Nome e email são obrigatórios" }, { status: 400 })
    }

    // Check if BSPAY credentials are configured
    if (!BSPAY_CLIENT_ID || !BSPAY_CLIENT_SECRET) {
      console.error("[BSPAY] Missing credentials")
      return NextResponse.json({ error: "Credenciais de pagamento não configuradas" }, { status: 500 })
    }

    // Get access token
    const accessToken = await getBspayToken()
    if (!accessToken) {
      return NextResponse.json({ error: "Erro ao autenticar com gateway de pagamento" }, { status: 500 })
    }

    // Generate unique transaction ID
    const txId = generateTxId()

    // Create PIX QR Code
    const pixResponse = await fetch(`${BSPAY_API_URL}/qrcode`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        txId: txId,
        valor: product.price,
        descricao: product.description,
        expiracao: 3600, // 1 hour expiration
        devedor: {
          nome: customerName,
          cpf: customerCpf?.replace(/\D/g, "") || undefined,
          email: customerEmail,
        },
        infoAdicionais: [
          { nome: "Produto", valor: product.name },
          { nome: "Plataforma", valor: "Apollo" },
        ],
      }),
    })

    if (!pixResponse.ok) {
      const errorText = await pixResponse.text()
      console.error("[BSPAY] PIX generation error:", errorText)
      return NextResponse.json({ error: "Erro ao gerar QR Code PIX" }, { status: 500 })
    }

    const pixData = await pixResponse.json()

    return NextResponse.json({
      success: true,
      txId: txId,
      qrCode: pixData.qrCode || pixData.qrcode || pixData.pixCopiaECola,
      qrCodeImage: pixData.qrCodeImage || pixData.imagemQrcode,
      expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
      product: {
        id: productId,
        name: product.name,
        price: product.price,
      },
    })
  } catch (error) {
    console.error("[BSPAY] Error:", error)
    return NextResponse.json({ error: "Erro interno ao processar pagamento" }, { status: 500 })
  }
}
