import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import crypto from "crypto"

// Função para validar assinatura do webhook BSPay
function validateBSPaySignature(
  payload: string,
  signature: string,
  webhookSecret: string
): boolean {
  const hash = crypto.createHmac("sha256", webhookSecret).update(payload).digest("hex")
  return hash === signature
}

// Função para extrair email do payload
function extractCustomerEmail(data: any): string | null {
  // Tentar diferentes campos que podem conter o email
  return (
    data.customer?.email ||
    data.customer_email ||
    data.email ||
    data.external_id ||
    data.customer_id ||
    null
  )
}

// Função para extrair ID externo (para idempotência)
function extractTransactionId(data: any): string {
  return data.payment_id || data.transaction_id || data.id || `bspay_${Date.now()}`
}

// Função para verificar se o pagamento foi aprovado
function isPaymentApproved(data: any): boolean {
  const status = data.status?.toLowerCase() || data.payment_status?.toLowerCase() || ""
  return (
    status === "approved" ||
    status === "paid" ||
    status === "completed" ||
    status === "success"
  )
}

// Função para ativar Safety Pro no banco de dados
async function activateSafetyPro(email: string, paymentData: any): Promise<boolean> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("safety_pro_purchases")
    .upsert(
      {
        email: email.toLowerCase(),
        customer_name: paymentData.customer_name || "Cliente BSPay",
        transaction_id: extractTransactionId(paymentData),
        product_name: "Safety Pro (BSPay)",
        amount: paymentData.amount || paymentData.value || 0,
        status: "active",
        purchased_at: new Date().toISOString(),
        perfectpay_data: paymentData, // Mantém compatibilidade, renomear depois se necessário
      },
      {
        onConflict: "email",
      }
    )
    .select()

  if (error) {
    console.error("[v0] BSPay: Erro ao ativar Safety Pro:", error)
    return false
  }

  console.log("[v0] BSPay: Safety Pro ativado para:", email)
  return true
}

// Função para desativar/reembolsar Safety Pro
async function refundSafetyPro(email: string, paymentData: any): Promise<boolean> {
  const supabase = await createClient()

  const { error } = await supabase
    .from("safety_pro_purchases")
    .update({
      status: "refunded",
      perfectpay_data: paymentData,
    })
    .eq("email", email.toLowerCase())

  if (error) {
    console.error("[v0] BSPay: Erro ao reembolsar Safety Pro:", error)
    return false
  }

  console.log("[v0] BSPay: Safety Pro reembolsado para:", email)
  return true
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.text()
    const body = JSON.parse(payload)

    // Verificar assinatura do webhook (opcional, mas recomendado)
    const signature = request.headers.get("x-bspay-signature") || ""
    const webhookSecret = process.env.BSPAY_WEBHOOK_SECRET || ""

    if (webhookSecret && signature) {
      const isValid = validateBSPaySignature(payload, signature, webhookSecret)
      if (!isValid) {
        console.warn("[v0] BSPay: Assinatura inválida, rejeitando webhook")
        return NextResponse.json(
          { success: false, error: "Assinatura inválida" },
          { status: 401 }
        )
      }
    }

    console.log("[v0] BSPay Webhook recebido:", {
      event: body.event,
      status: body.status,
      customer: body.customer_email || body.email,
    })

    // Extrair dados do cliente
    const customerEmail = extractCustomerEmail(body)
    if (!customerEmail) {
      console.warn("[v0] BSPay: Email do cliente não encontrado")
      return NextResponse.json(
        { success: false, error: "Email do cliente não encontrado" },
        { status: 400 }
      )
    }

    // Verificar se é um evento de pagamento
    const eventType = body.event?.toLowerCase() || body.type?.toLowerCase() || ""
    if (!eventType.includes("payment")) {
      console.log("[v0] BSPay: Evento ignorado (não é pagamento):", eventType)
      return NextResponse.json({
        success: true,
        message: "Evento ignorado",
      })
    }

    // Verificar se é Safety Pro (opcional, se o produto for identificado)
    // Se BSPay enviar informações do produto, adicionar verificação aqui
    const productName = body.product?.name || body.product_name || ""
    const isSafetyPro =
      !productName || productName.toLowerCase().includes("safety pro") || productName === ""

    if (!isSafetyPro) {
      console.log("[v0] BSPay: Produto não é Safety Pro, ignorando")
      return NextResponse.json({
        success: true,
        message: "Produto não é Safety Pro",
      })
    }

    // Processar aprovação de pagamento
    if (isPaymentApproved(body)) {
      const success = await activateSafetyPro(customerEmail, body)
      return NextResponse.json({
        success,
        message: success ? "Safety Pro ativado com sucesso" : "Erro ao ativar Safety Pro",
        email: customerEmail,
      })
    }

    // Processar reembolso/cancelamento
    const isCancelled =
      body.status?.toLowerCase() === "cancelled" ||
      body.status?.toLowerCase() === "refunded" ||
      body.status?.toLowerCase() === "failed"

    if (isCancelled) {
      const success = await refundSafetyPro(customerEmail, body)
      return NextResponse.json({
        success,
        message: success ? "Safety Pro desativado" : "Erro ao desativar Safety Pro",
        email: customerEmail,
      })
    }

    // Evento não processado
    console.log("[v0] BSPay: Status não reconhecido:", body.status)
    return NextResponse.json({
      success: true,
      message: "Evento recebido mas não processado",
    })
  } catch (error) {
    console.error("[v0] BSPay Webhook error:", error)
    return NextResponse.json(
      { success: false, error: "Erro ao processar webhook" },
      { status: 500 }
    )
  }
}

// Health check para verificar se o webhook está ativo
export async function GET(request: NextRequest) {
  return NextResponse.json({
    status: "ok",
    service: "BSPay Webhook",
    timestamp: new Date().toISOString(),
  })
}
