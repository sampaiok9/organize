import { NextResponse } from "next/server"

// Webhook para receber notificações de pagamento da BSPAY
export async function POST(request: Request) {
  try {
    const body = await request.json()

    console.log("[BSPAY Webhook] Received:", JSON.stringify(body))

    const { txId, status, valor, dataPagamento } = body

    if (status === "CONCLUIDA" || status === "PAGO") {
      // Payment confirmed - here you would:
      // 1. Update user's subscription/access in your database
      // 2. Send confirmation email
      // 3. Enable the purchased feature

      console.log(`[BSPAY Webhook] Payment confirmed for txId: ${txId}, amount: ${valor}`)

      // TODO: Implement your business logic here
      // Example: await activateSafetyPro(txId, userId)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("[BSPAY Webhook] Error:", error)
    return NextResponse.json({ error: "Webhook processing error" }, { status: 500 })
  }
}
